"use client"

import { useCallback, useEffect } from "react"
import useSWR from "swr"

import type { ScheduleResponse } from "@/lib/schedule/types"

const REFRESH_INTERVAL = 60_000

async function fetchSchedule(): Promise<ScheduleResponse> {
  const res = await fetch("/api/schedule")
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ?? `Failed to load schedule (${res.status})`)
  }
  return res.json()
}

export function useSchedule() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<ScheduleResponse>(
    "/api/schedule",
    fetchSchedule,
    {
      refreshInterval: REFRESH_INTERVAL,
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 5_000,
    }
  )

  const refresh = useCallback(() => mutate(), [mutate])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        mutate()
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
