import { parse } from "date-fns"
import Papa from "papaparse"

import type { ScheduleEvent } from "./types"

type CsvRow = Record<string, string>

function parseKoreanDate(raw: string): Date | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const match = trimmed.match(/^(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})$/)
  if (!match) return null

  const [, year, month, day] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  if (Number.isNaN(date.getTime())) return null
  return date
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function parseTime(raw: string): { time: string | null; isAllDay: boolean } {
  const trimmed = raw.trim()
  if (!trimmed || trimmed === "종일") {
    return { time: null, isAllDay: true }
  }
  return { time: trimmed, isAllDay: false }
}

function parseCompleted(raw: string): boolean {
  return raw.trim().toUpperCase() === "TRUE"
}

function createEventId(date: string, time: string | null, title: string): string {
  return `${date}-${time ?? "all-day"}-${title}`.replace(/\s+/g, "-")
}

function compareEvents(a: ScheduleEvent, b: ScheduleEvent): number {
  if (a.date !== b.date) return a.date.localeCompare(b.date)
  if (a.isAllDay !== b.isAllDay) return a.isAllDay ? -1 : 1
  if (!a.time && !b.time) return a.title.localeCompare(b.title, "ko")
  if (!a.time) return -1
  if (!b.time) return 1
  return a.time.localeCompare(b.time)
}

export function parseScheduleCsv(csv: string): ScheduleEvent[] {
  const { data, errors } = Papa.parse<CsvRow>(csv, {
    header: true,
    skipEmptyLines: true,
  })

  if (errors.length > 0) {
    console.warn("[schedule] CSV parse warnings:", errors.slice(0, 3))
  }

  const events: ScheduleEvent[] = []

  for (const row of data) {
    const dateRaw = row["날짜"]?.trim()
    const title = row["주요 일정/내용"]?.trim()
    if (!dateRaw || !title) continue

    const parsedDate = parseKoreanDate(dateRaw)
    if (!parsedDate) {
      console.warn("[schedule] Skipping row with invalid date:", dateRaw)
      continue
    }

    const { time, isAllDay } = parseTime(row["시간"] ?? "")
    const isoDate = toIsoDate(parsedDate)

    events.push({
      id: createEventId(isoDate, time, title),
      date: isoDate,
      dayOfWeek: row["요일"]?.trim() ?? "",
      time,
      isAllDay,
      title,
      department: row["담당 부서"]?.trim() || "미지정",
      completed: parseCompleted(row["진행 상태 (완료 여부)"] ?? ""),
      notes: row["비고"]?.trim() || null,
    })
  }

  return events.sort(compareEvents)
}

export function getSheetExportUrl(sheetId: string, gid: string): string {
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
}

/** Parse display month from events (defaults to Dec 2025 for this sheet). */
export function getDefaultCalendarMonth(events: ScheduleEvent[]): Date {
  if (events.length === 0) {
    return parse("2025-12-01", "yyyy-MM-dd", new Date())
  }
  const [first] = events
  const [y, m] = first.date.split("-").map(Number)
  return new Date(y, m - 1, 1)
}
