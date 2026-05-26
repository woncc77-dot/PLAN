"use client"

import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getDepartmentColor } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"

type EventChipProps = {
  event: ScheduleEvent
  compact?: boolean
  onClick?: () => void
}

export function EventChip({ event, compact = false, onClick }: EventChipProps) {
  const colors = getDepartmentColor(event.department)

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      className={cn(
        "flex w-full min-w-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[11px] leading-tight transition-opacity hover:opacity-90",
        colors.bg,
        colors.border,
        event.completed && "opacity-60"
      )}
    >
      {event.completed && (
        <Check className="size-3 shrink-0 text-muted-foreground" aria-hidden />
      )}
      {!event.isAllDay && event.time && (
        <span className={cn("shrink-0 font-medium tabular-nums", colors.text)}>
          {event.time}
        </span>
      )}
      {event.isAllDay && !compact && (
        <Badge variant="secondary" className="h-4 shrink-0 px-1 text-[9px]">
          종일
        </Badge>
      )}
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          colors.text,
          event.completed && "line-through"
        )}
      >
        {event.title}
      </span>
    </button>
  )
}
