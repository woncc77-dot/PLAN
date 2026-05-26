"use client"

import { useCallback, useEffect } from "react"
import useSWR from "swr"

import type { ScheduleResponse } from "@/lib/schedule/types"

const REFRESH_INTERVAL = 30_000

async function fetchSchedule(): Promise<ScheduleResponse> {
  const res = await fetch(`/api/schedule?_=${Date.now()}`, {
    cache: "no-store",
    headers: { "Cache-Control": "no-cache" },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Failed to load schedule (${res.status})`)
  }
  return res.json()
}

export function useSchedule() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<ScheduleResponse>(
    "schedule-live",
    fetchSchedule,
    {
      refreshInterval: REFRESH_INTERVAL,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 2_000,
      keepPreviousData: true,
    }
  )

  const refresh = useCallback(async () => {
    await mutate(fetchSchedule(), { revalidate: false })
  }, [mutate])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void mutate()
      }
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [mutate])

  return {
    events: data?.events ?? [],
    fetchedAt: data?.fetchedAt ?? null,
    isLoading,
    isValidating,
    error: error as Error | undefined,
    refresh,
  }
}
