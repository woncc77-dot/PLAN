import { getSheetExportUrl, parseScheduleCsv } from "@/lib/schedule/parse"
import type { ScheduleResponse } from "@/lib/schedule/types"

/** Always run on the server — do not statically cache this route on Vercel. */
export const dynamic = "force-dynamic"
export const revalidate = 0

/** Public Golden Rabbit Dec 2025 sheet — override with SHEET_ID on Vercel if needed. */
const DEFAULT_SHEET_ID = "1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24"

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
}

export async function GET() {
  const sheetId = process.env.SHEET_ID?.trim() || DEFAULT_SHEET_ID
  const gid = process.env.SHEET_GID?.trim() || "0"

  const url = `${getSheetExportUrl(sheetId, gid)}&_=${Date.now()}`

  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache",
      },
    })

    if (!response.ok) {
      return Response.json(
        { error: `Failed to fetch spreadsheet (${response.status})` },
        { status: 502, headers: NO_CACHE_HEADERS }
      )
    }

    const buffer = await response.arrayBuffer()
    const csv = new TextDecoder("utf-8").decode(buffer)
    const events = parseScheduleCsv(csv)

    const body: ScheduleResponse = {
      events,
      fetchedAt: new Date().toISOString(),
      source: getSheetExportUrl(sheetId, gid),
    }

    return Response.json(body, { headers: NO_CACHE_HEADERS })
  } catch (error) {
    console.error("[schedule] Fetch error:", error)
    return Response.json(
      { error: "Failed to load schedule data" },
      { status: 500, headers: NO_CACHE_HEADERS }
    )
  }
}
