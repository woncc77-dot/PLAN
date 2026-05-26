"use client"

import { getDepartmentColor, getUniqueDepartments } from "@/lib/schedule/colors"
import type { ScheduleEvent } from "@/lib/schedule/types"
import { cn } from "@/lib/utils"

type DepartmentLegendProps = {
  events: ScheduleEvent[]
}

export function DepartmentLegend({ events }: DepartmentLegendProps) {
  const departments = getUniqueDepartments(events)

  if (departments.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {departments.map((dept) => {
        const colors = getDepartmentColor(dept)
        return (
          <span
            key={dept}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
              colors.bg,
              colors.border,
              colors.text
            )}
          >
            <span
              className={cn("size-2 rounded-full", colors.bg.replace("/15", ""))}
              aria-hidden
            />
            {dept}
          </span>
        )
      })}
    </div>
  )
}
