"use client"

import { format, parseISO } from "date-fns"

import { EventChip } from "@/components/schedule/EventChip"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { ScheduleEvent } from "@/lib/schedule/types"
import {
  compareEventTime,
  getWeekDays,
  groupEventsByDate,
  isDayToday,
  isDayWeekend,
  ko,
  toDateKey,
} from "@/lib/schedule/utils"

type WeekViewProps = {
  anchor: Date
  events: ScheduleEvent[]
  onSelectDate: (dateKey: string) => void
}

export function WeekView({ anchor, events, onSelectDate }: WeekViewProps) {
  const weekDays = getWeekDays(anchor)
  const byDate = groupEventsByDate(events)

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {weekDays.map((day) => {
        const dateKey = toDateKey(day)
        const dayEvents = [...(byDate.get(dateKey) ?? [])].sort(compareEventTime)
        const allDay = dayEvents.filter((e) => e.isAllDay)
        const timed = dayEvents.filter((e) => !e.isAllDay)
        const today = isDayToday(day)
        const weekend = isDayWeekend(day)

        return (
          <Card
            key={dateKey}
            className={cn(
              "cursor-pointer transition-shadow hover:shadow-md",
              today && "border-primary/50 ring-1 ring-primary/30",
              weekend && "bg-muted/30"
            )}
            onClick={() => onSelectDate(dateKey)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-sm font-medium">
                <span>{format(day, "EEE M/d", { locale: ko })}</span>
                {today && <Badge variant="default">오늘</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {dayEvents.length === 0 ? (
                <p className="text-xs text-muted-foreground">일정 없음</p>
              ) : (
                <>
                  {allDay.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        종일
                      </p>
                      {allDay.map((event) => (
                        <EventChip
                          key={event.id}
                          event={event}
                          onClick={() => onSelectDate(dateKey)}
                        />
                      ))}
                    </div>
                  )}
                  {timed.length > 0 && (
                    <div className="space-y-1">
                      {allDay.length > 0 && (
                        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                          시간별
                        </p>
                      )}
                      {timed.map((event) => (
                        <EventChip
                          key={event.id}
                          event={event}
                          onClick={() => onSelectDate(dateKey)}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
