"use client"

import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { getUniqueDepartments } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"
import { formatMonthLabel, navigateMonth } from "@/lib/schedule/utils"
import { cn } from "@/lib/utils"

export type ViewMode = "month" | "week"

type ScheduleToolbarProps = {
  month: Date
  viewMode: ViewMode
  department: string | null
  showCompleted: boolean
  departments: string[]
  isValidating: boolean
  onMonthChange: (month: Date) => void
  onViewModeChange: (mode: ViewMode) => void
  onDepartmentChange: (dept: string | null) => void
  onShowCompletedChange: (show: boolean) => void
  onRefresh: () => void
}

export function ScheduleToolbar({
  month,
  viewMode,
  department,
  showCompleted,
  departments,
  isValidating,
  onMonthChange,
  onViewModeChange,
  onDepartmentChange,
  onShowCompletedChange,
  onRefresh,
}: ScheduleToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onMonthChange(navigateMonth(month, -1))}
          aria-label="이전 달"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <h2 className="min-w-[120px] text-center text-lg font-semibold">
          {formatMonthLabel(month)}
        </h2>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onMonthChange(navigateMonth(month, 1))}
          aria-label="다음 달"
        >
          <ChevronRight className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="ml-1"
          onClick={() => onMonthChange(new Date(2025, 11, 1))}
        >
          12월
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          type="single"
          value={viewMode}
          onValueChange={(v) => v && onViewModeChange(v as ViewMode)}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="month" aria-label="월간 보기">
            월
          </ToggleGroupItem>
          <ToggleGroupItem value="week" aria-label="주간 보기">
            주
          </ToggleGroupItem>
        </ToggleGroup>

        <Select
          value={department ?? "all"}
          onValueChange={(v) => onDepartmentChange(v === "all" ? null : v)}
        >
          <SelectTrigger className="w-[140px]" size="sm">
            <SelectValue placeholder="부서" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 부서</SelectItem>
            {departments.map((dept) => (
              <SelectItem key={dept} value={dept}>
                {dept}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <ToggleGroup
          type="single"
          value={showCompleted ? "all" : "pending"}
          onValueChange={(v) => {
            if (v) onShowCompletedChange(v === "all")
          }}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="all">전체</ToggleGroupItem>
          <ToggleGroupItem value="pending">미완료</ToggleGroupItem>
        </ToggleGroup>

        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={isValidating}
          className="gap-1.5"
        >
          <RefreshCw className={cn("size-3.5", isValidating && "animate-spin")} />
          새로고침
        </Button>
      </div>
    </div>
  )
}

export function useToolbarDepartments(allEvents: ScheduleEvent[]): string[] {
  return getUniqueDepartments(allEvents)
}
