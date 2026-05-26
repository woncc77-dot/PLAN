export type ScheduleEvent = {
  id: string
  date: string
  dayOfWeek: string
  time: string | null
  isAllDay: boolean
  title: string
  department: string
  completed: boolean
  notes: string | null
}

export type ScheduleResponse = {
  events: ScheduleEvent[]
  fetchedAt: string
  source: string
}
