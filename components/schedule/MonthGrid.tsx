"use client"

import { EventChip } from "@/components/schedule/EventChip"
import { cn } from "@/lib/utils"
import type { ScheduleEvent } from "@/lib/schedule/types"
import {
  getMonthGridDays,
  groupEventsByDate,
  isCurrentMonth,
  isDayToday,
  isDayWeekend,
  isHolidayLike,
  toDateKey,
} from "@/lib/schedule/utils"

const WEEKDAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"]
const MAX_VISIBLE_EVENTS = 2

type MonthGridProps = {
  month: Date
  events: ScheduleEvent[]
  onSelectDate: (dateKey: string) => void
}

export function MonthGrid({ month, events, onSelectDate }: MonthGridProps) {
  const days = getMonthGridDays(month)
  const byDate = groupEventsByDate(events)

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-7 gap-px text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={cn(
              "py-2",
              (i === 5 || i === 6) && "text-muted-foreground/80"
            )}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border">
        {days.map((day) => {
          const dateKey = toDateKey(day)
          const dayEvents = byDate.get(dateKey) ?? []
          const inMonth = isCurrentMonth(day, month)
          const today = isDayToday(day)
          const weekend = isDayWeekend(day)
          const holiday = isHolidayLike(dayEvents)
          const visible = dayEvents.slice(0, MAX_VISIBLE_EVENTS)
          const hiddenCount = dayEvents.length - visible.length

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              aria-label={`${dateKey}, 일정 ${dayEvents.length}건`}
              className={cn(
                "flex min-h-[88px] flex-col gap-1 bg-background p-1.5 text-left transition-colors hover:bg-muted/50 sm:min-h-[100px] sm:p-2",
                !inMonth && "bg-muted/30 text-muted-foreground",
                weekend && inMonth && "bg-muted/20",
                holiday && "bg-muted/40",
                today && "ring-2 ring-inset ring-primary/50"
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium sm:size-7 sm:text-sm",
                  today && "bg-primary text-primary-foreground",
                  !today && inMonth && "text-foreground",
                  !inMonth && "text-muted-foreground"
                )}
              >
                {day.getDate()}
              </span>

              <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden">
                {visible.map((event) => (
                  <EventChip
                    key={event.id}
                    event={event}
                    compact
                    onClick={() => onSelectDate(dateKey)}
                  />
                ))}
                {hiddenCount > 0 && (
                  <span className="px-1 text-[10px] font-medium text-muted-foreground">
                    +{hiddenCount} more
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
