import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  isWeekend,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { ko } from "date-fns/locale"

import type { ScheduleEvent } from "./types"

export { ko }

export function formatMonthLabel(date: Date): string {
  return format(date, "yyyy년 M월", { locale: ko })
}

export function formatDayLabel(date: Date): string {
  return format(date, "M월 d일 (EEE)", { locale: ko })
}

export function formatFetchedAt(iso: string): string {
  return format(parseISO(iso), "a h:mm", { locale: ko }) + " 갱신"
}

export function filterEvents(
  events: ScheduleEvent[],
  options: {
    department: string | null
    showCompleted: boolean
    month: Date
  }
): ScheduleEvent[] {
  return events.filter((event) => {
    const eventDate = parseISO(event.date)
    if (!isSameMonth(eventDate, options.month)) return false
    if (options.department && event.department !== options.department) return false
    if (!options.showCompleted && event.completed) return false
    return true
  })
}

export function groupEventsByDate(events: ScheduleEvent[]): Map<string, ScheduleEvent[]> {
  const map = new Map<string, ScheduleEvent[]>()
  for (const event of events) {
    const list = map.get(event.date) ?? []
    list.push(event)
    map.set(event.date, list)
  }
  return map
}

export function getMonthGridDays(month: Date): Date[] {
  const monthStart = startOfMonth(month)
  const monthEnd = endOfMonth(month)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days: Date[] = []
  let current = gridStart
  while (current <= gridEnd) {
    days.push(current)
    current = addDays(current, 1)
  }
  return days
}

export function getWeekDays(anchor: Date): Date[] {
  const weekStart = startOfWeek(anchor, { weekStartsOn: 1 })
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
}

export function navigateMonth(month: Date, delta: number): Date {
  return delta > 0 ? addMonths(month, delta) : subMonths(month, Math.abs(delta))
}

export function isCurrentMonth(day: Date, month: Date): boolean {
  return isSameMonth(day, month)
}

export function isDayToday(day: Date): boolean {
  return isToday(day)
}

export function isDayWeekend(day: Date): boolean {
  return isWeekend(day)
}

export function toDateKey(day: Date): string {
  return format(day, "yyyy-MM-dd")
}

export function isHolidayLike(events: ScheduleEvent[]): boolean {
  return events.some(
    (e) =>
      e.isAllDay &&
      (e.department === "-" || e.title.includes("공휴") || e.title.includes("휴무"))
  )
}

export function compareEventTime(a: ScheduleEvent, b: ScheduleEvent): number {
  if (a.isAllDay !== b.isAllDay) return a.isAllDay ? -1 : 1
  if (!a.time && !b.time) return 0
  if (!a.time) return -1
  if (!b.time) return 1
  return a.time.localeCompare(b.time)
}

export { isSameDay, parseISO, startOfWeek, addDays }
