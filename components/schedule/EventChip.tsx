"use client"

import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getDepartmentColor } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"

type EventChipProps = {
  event: ScheduleEvent
  compact?: boolean
  /** false when a parent (day cell, card) handles clicks — avoids nested buttons */
  interactive?: boolean
  onClick?: () => void
}

export function EventChip({
  event,
  compact = false,
  interactive = true,
  onClick,
}: EventChipProps) {
  const colors = getDepartmentColor(event.department)

  const className = cn(
    "flex w-full min-w-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[11px] leading-tight",
    colors.bg,
    colors.border,
    event.completed && "opacity-60",
    interactive &&
      "transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  )

  const content = (
    <>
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
    </>
  )

  if (!interactive) {
    return (
      <div className={className} aria-hidden>
        {content}
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      className={className}
    >
      {content}
    </button>
  )
}
