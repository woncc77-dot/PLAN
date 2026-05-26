"use client"

import { useMemo, useState } from "react"
import { parseISO, startOfWeek } from "date-fns"

import { DayEventsSheet } from "@/components/schedule/DayEventsSheet"
import { DepartmentLegend } from "@/components/schedule/DepartmentLegend"
import { MonthGrid } from "@/components/schedule/MonthGrid"
import {
  ScheduleToolbar,
  type ViewMode,
  useToolbarDepartments,
} from "@/components/schedule/ScheduleToolbar"
import { WeekView } from "@/components/schedule/WeekView"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { useSchedule } from "@/hooks/useSchedule"
import type { ScheduleEvent } from "@/lib/schedule/types"
import {
  filterEvents,
  formatFetchedAt,
  getWeekDays,
  toDateKey,
} from "@/lib/schedule/utils"

export function ScheduleDashboard() {
  const { events, fetchedAt, isLoading, isValidating, error, refresh } = useSchedule()
  const [month, setMonth] = useState<Date>(() => new Date(2025, 11, 1))
  const [viewMode, setViewMode] = useState<ViewMode>("month")
  const [department, setDepartment] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(true)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const filtered = useMemo(() => {
    const baseFilter = (list: ScheduleEvent[]) =>
      list.filter((e: ScheduleEvent) => {
        if (department && e.department !== department) return false
        if (!showCompleted && e.completed) return false
        return true
      })

    if (viewMode === "week") {
      const weekKeys = new Set(
        getWeekDays(
          selectedDate != null
            ? parseISO(selectedDate)
            : startOfWeek(month, { weekStartsOn: 1 })
        ).map(toDateKey)
      )
      return baseFilter(events).filter((e: ScheduleEvent) => weekKeys.has(e.date))
    }

    return filterEvents(events, {
      department,
      showCompleted,
      month,
    })
  }, [events, department, showCompleted, month, viewMode, selectedDate])

  const departments = useToolbarDepartments(events)

  const stats = useMemo(() => {
    const completed = filtered.filter((e) => e.completed).length
    const pending = filtered.filter((e) => !e.completed).length
    return { completed, pending, total: filtered.length }
  }, [filtered])

  const sheetEvents = useMemo(() => {
    if (!selectedDate) return []
    return filtered.filter((e) => e.date === selectedDate)
  }, [filtered, selectedDate])

  const handleSelectDate = (dateKey: string) => {
    setSelectedDate(dateKey)
    setSheetOpen(true)
  }

  if (isLoading && events.length === 0) {
    return <DashboardSkeleton />
  }

  if (error && events.length === 0) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle>일정을 불러올 수 없습니다</CardTitle>
          <CardDescription>{error.message}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => refresh()}>다시 시도</Button>
        </CardContent>
      </Card>
    )
  }

  const weekAnchor =
    selectedDate != null
      ? parseISO(selectedDate)
      : startOfWeek(month, { weekStartsOn: 1 })

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-muted-foreground">골든래빗</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          2025년 12월 일정 대시보드
        </h1>
        {fetchedAt && (
          <p className="text-xs text-muted-foreground">
            Google Sheets 연동 · {formatFetchedAt(fetchedAt)} · 30초마다 자동 갱신
            {isValidating && " · 업데이트 중…"}
          </p>
        )}
      </header>

      <ScheduleToolbar
        month={month}
        viewMode={viewMode}
        department={department}
        showCompleted={showCompleted}
        departments={departments}
        isValidating={isValidating}
        onMonthChange={setMonth}
        onViewModeChange={setViewMode}
        onDepartmentChange={setDepartment}
        onShowCompletedChange={setShowCompleted}
        onRefresh={refresh}
      />

      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
        <span>총 {stats.total}건</span>
        <span>완료 {stats.completed}</span>
        <span>진행 중 {stats.pending}</span>
      </div>

      {viewMode === "month" ? (
        <MonthGrid
          month={month}
          events={filtered}
          onSelectDate={handleSelectDate}
        />
      ) : (
        <WeekView
          anchor={weekAnchor}
          events={filtered}
          onSelectDate={handleSelectDate}
        />
      )}

      <section className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">부서별 색상</h3>
        <DepartmentLegend events={filtered} />
      </section>

      <DayEventsSheet
        date={selectedDate}
        events={sheetEvents}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-[480px] w-full rounded-lg" />
    </div>
  )
}
