import { getSheetExportUrl, parseScheduleCsv } from "@/lib/schedule/parse"
import type { ScheduleResponse } from "@/lib/schedule/types"

export const revalidate = 60

export async function GET() {
  const sheetId = process.env.SHEET_ID
  const gid = process.env.SHEET_GID ?? "0"

  if (!sheetId) {
    return Response.json(
      { error: "SHEET_ID environment variable is not configured" },
      { status: 500 }
    )
  }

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
