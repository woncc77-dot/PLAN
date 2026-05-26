import { getSheetExportUrl, parseScheduleCsv } from "@/lib/schedule/parse"
import type { ScheduleResponse } from "@/lib/schedule/types"

export const revalidate = 60

/** Public Golden Rabbit Dec 2025 sheet — override with SHEET_ID on Vercel if needed. */
const DEFAULT_SHEET_ID = "1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24"

export async function GET() {
  const sheetId = process.env.SHEET_ID?.trim() || DEFAULT_SHEET_ID
  const gid = process.env.SHEET_GID?.trim() || "0"

  const url = getSheetExportUrl(sheetId, gid)

  try {
    const response = await fetch(url, {
      next: { revalidate: 60 },
    })

    if (!response.ok) {
      return Response.json(
        { error: `Failed to fetch spreadsheet (${response.status})` },
        { status: 502 }
      )
    }

    const buffer = await response.arrayBuffer()
    const csv = new TextDecoder("utf-8").decode(buffer)
    const events = parseScheduleCsv(csv)

    const body: ScheduleResponse = {
      events,
      fetchedAt: new Date().toISOString(),
      source: url,
    }

    return Response.json(body)
  } catch (error) {
    console.error("[schedule] Fetch error:", error)
    return Response.json(
      { error: "Failed to load schedule data" },
      { status: 500 }
    )
  }
}
