"use client"

import { parseISO } from "date-fns"

import { Badge } from "@/components/ui/badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { getDepartmentColor } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"
import { compareEventTime, formatDayLabel } from "@/lib/schedule/utils"
import { cn } from "@/lib/utils"

type DayEventsSheetProps = {
  date: string | null
  events: ScheduleEvent[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DayEventsSheet({
  date,
  events,
  open,
  onOpenChange,
}: DayEventsSheetProps) {
  const day = date ? parseISO(date) : null
  const sorted = [...events].sort(compareEventTime)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{day ? formatDayLabel(day) : "일정"}</SheetTitle>
          <SheetDescription>
            {sorted.length > 0
              ? `${sorted.length}건의 일정`
              : "이 날짜에 등록된 일정이 없습니다."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-6">
          {sorted.length === 0 && (
            <p className="text-sm text-muted-foreground">표시할 일정이 없습니다.</p>
          )}
          {sorted.map((event, index) => (
            <div key={event.id}>
              {index > 0 && <Separator className="mb-3" />}
              <DayEventDetail event={event} />
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function DayEventDetail({ event }: { event: ScheduleEvent }) {
  const colors = getDepartmentColor(event.department)

  return (
    <article className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={cn(colors.bg, colors.border, colors.text)}>
          {event.department}
        </Badge>
        {event.completed ? (
          <Badge variant="secondary">완료</Badge>
        ) : (
          <Badge variant="outline">진행 중</Badge>
        )}
        {event.isAllDay ? (
          <Badge>종일</Badge>
        ) : (
          event.time && (
            <span className="text-sm font-medium tabular-nums">{event.time}</span>
          )
        )}
      </div>
      <h3
        className={cn(
          "text-base font-semibold leading-snug",
          event.completed && "text-muted-foreground line-through"
        )}
      >
        {event.title}
      </h3>
      {event.notes && (
        <p className="text-sm leading-relaxed text-muted-foreground">{event.notes}</p>
      )}
    </article>
  )
}
