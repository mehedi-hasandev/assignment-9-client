"use client"

import * as React from "react"
import type { SavedTuition } from "@/lib/student-saved-tuitions"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function parseSavedTuitions(payload: unknown): SavedTuition[] {
  if (!Array.isArray(payload)) {
    throw new Error("The saved tuitions service returned an invalid response.")
  }

  return payload.map((item) => {
    if (!isRecord(item) || !isRecord(item.tuition)) {
      throw new Error("The saved tuitions service returned an invalid record.")
    }

    const tuition = item.tuition
    if (
      typeof item.id !== "string" ||
      (item.savedAt !== null && typeof item.savedAt !== "string") ||
      typeof tuition.id !== "string" ||
      typeof tuition.title !== "string" ||
      typeof tuition.subject !== "string" ||
      typeof tuition.tutorName !== "string" ||
      (tuition.monthlyFee !== null &&
        typeof tuition.monthlyFee !== "string" &&
        typeof tuition.monthlyFee !== "number")
    ) {
      throw new Error("The saved tuitions service returned an invalid record.")
    }

    return {
      id: item.id,
      savedAt: item.savedAt,
      tuition: {
        id: tuition.id,
        title: tuition.title,
        subject: tuition.subject,
        tutorName: tuition.tutorName,
        monthlyFee: tuition.monthlyFee,
      },
    }
  })
}

export function useStudentSavedTuitions() {
  const [savedTuitions, setSavedTuitions] = React.useState<SavedTuition[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [requestNumber, setRequestNumber] = React.useState(0)

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadSavedTuitions() {
      try {
        const response = await fetch("/api/student/saved-tuitions", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        })

        const payload: unknown = await response.json()
        if (!response.ok) {
          const message =
            isRecord(payload) && typeof payload.message === "string"
              ? payload.message
              : isRecord(payload) && typeof payload.error === "string"
                ? payload.error
                : "Unable to load your saved tuitions."
          throw new Error(message)
        }

        setSavedTuitions(parseSavedTuitions(payload))
        setError(null)
      } catch (cause) {
        if (controller.signal.aborted) return
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your saved tuitions."
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadSavedTuitions()
    return () => controller.abort()
  }, [requestNumber])

  const retry = React.useCallback(() => {
    setError(null)
    setLoading(true)
    setRequestNumber((current) => current + 1)
  }, [])

  return { savedTuitions, loading, error, retry }
}
