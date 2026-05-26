const PALETTE = [
  { bg: "bg-blue-500/15", border: "border-blue-500/40", text: "text-blue-700 dark:text-blue-300" },
  { bg: "bg-emerald-500/15", border: "border-emerald-500/40", text: "text-emerald-700 dark:text-emerald-300" },
  { bg: "bg-violet-500/15", border: "border-violet-500/40", text: "text-violet-700 dark:text-violet-300" },
  { bg: "bg-amber-500/15", border: "border-amber-500/40", text: "text-amber-700 dark:text-amber-300" },
  { bg: "bg-rose-500/15", border: "border-rose-500/40", text: "text-rose-700 dark:text-rose-300" },
  { bg: "bg-cyan-500/15", border: "border-cyan-500/40", text: "text-cyan-700 dark:text-cyan-300" },
  { bg: "bg-orange-500/15", border: "border-orange-500/40", text: "text-orange-700 dark:text-orange-300" },
  { bg: "bg-fuchsia-500/15", border: "border-fuchsia-500/40", text: "text-fuchsia-700 dark:text-fuchsia-300" },
] as const

export type DepartmentColor = (typeof PALETTE)[number]

const departmentColorMap = new Map<string, DepartmentColor>()

function hashDepartment(department: string): number {
  let hash = 0
  for (let i = 0; i < department.length; i++) {
    hash = (hash + department.charCodeAt(i) * (i + 1)) % 9973
  }
  return hash
}

export function getDepartmentColor(department: string): DepartmentColor {
  const key = department.trim() || "기타"
  const cached = departmentColorMap.get(key)
  if (cached) return cached

  const color = PALETTE[hashDepartment(key) % PALETTE.length]
  departmentColorMap.set(key, color)
  return color
}

export function getUniqueDepartments(events: { department: string }[]): string[] {
  return [...new Set(events.map((e) => e.department.trim()).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "ko")
  )
}
