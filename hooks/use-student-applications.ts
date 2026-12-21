"use client"

import * as React from "react"
import type { StudentApplication } from "@/lib/student-applications"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function parseApplications(payload: unknown): StudentApplication[] {
  if (!Array.isArray(payload)) {
    throw new Error("The applications service returned an invalid response.")
  }

  return payload.map((item) => {
    if (!isRecord(item) || !isRecord(item.tuition)) {
      throw new Error("The applications service returned an invalid record.")
    }

    const tuition = item.tuition
    const tutor = tuition.tutor
    if (
      typeof item.id !== "string" ||
      (item.tuitionId !== null && typeof item.tuitionId !== "string") ||
      typeof tuition.title !== "string" ||
      typeof tuition.subject !== "string" ||
      !isRecord(tutor) ||
      typeof tutor.name !== "string" ||
      (typeof item.status !== "string" && typeof item.status !== "number") ||
      (item.appliedAt !== null && typeof item.appliedAt !== "string") ||
      (tuition.monthlyFee !== null &&
        typeof tuition.monthlyFee !== "string" &&
        typeof tuition.monthlyFee !== "number")
    ) {
      throw new Error("The applications service returned an invalid record.")
    }

    return {
      id: item.id,
      tuitionId: typeof item.tuitionId === "string" ? item.tuitionId : null,
      tuition: {
        title: tuition.title,
        subject: tuition.subject,
        tutor: {
          name: tutor.name,
          email: typeof tutor.email === "string" ? tutor.email : null,
        },
        monthlyFee: tuition.monthlyFee,
      },
      appliedAt: item.appliedAt,
      status: String(item.status),
    }
  })
}

export function useStudentApplications() {
  const [applications, setApplications] = React.useState<StudentApplication[]>(
    []
  )
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [requestNumber, setRequestNumber] = React.useState(0)

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadApplications() {
      try {
        const response = await fetch("/api/student/applications", {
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
                : "Unable to load your applications."
          throw new Error(message)
        }

        setApplications(parseApplications(payload))
        setError(null)
      } catch (cause) {
        if (controller.signal.aborted) return
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your applications."
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadApplications()
    return () => controller.abort()
  }, [requestNumber])

  const retry = React.useCallback(() => {
    setError(null)
    setLoading(true)
    setRequestNumber((current) => current + 1)
  }, [])

  return { applications, loading, error, retry }
}
