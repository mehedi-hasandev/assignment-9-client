import { headers } from "next/headers"
import { auth } from "@/lib/auth"

const backendBaseUrl = process.env.SERVER_API_URL || "http://localhost:5000"

export type TutorRecord = Record<string, unknown>

export type TutorSectionData = {
  rows: TutorRecord[]
  error: string
}

function isRecord(value: unknown): value is TutorRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function errorMessage(payload: unknown, fallback: string) {
  if (isRecord(payload)) {
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message
    }
    if (typeof payload.error === "string" && payload.error.trim()) {
      return payload.error
    }
  }
  return fallback
}

async function requestBackend(path: string): Promise<unknown> {
  const requestHeaders = await headers()
  const cookie = requestHeaders.get("cookie")
  const session = await auth.api.getSession({ headers: requestHeaders })
  const authorization = session
    ? `Bearer ${(await auth.api.getToken({ headers: requestHeaders })).token}`
    : undefined
  const url = new URL(path, `${backendBaseUrl.replace(/\/+$/, "")}/`)

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      ...(cookie ? { cookie } : {}),
      ...(authorization ? { authorization } : {}),
    },
    cache: "no-store",
  })

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    if (response.ok) return null
  }

  if (!response.ok) {
    throw new Error(
      errorMessage(
        payload,
        `The tuition service returned an error (${response.status}).`
      )
    )
  }

  return payload
}

function recordsFrom(payload: unknown, message: string): TutorRecord[] {
  if (!Array.isArray(payload) || !payload.every(isRecord)) {
    throw new Error(message)
  }
  return payload
}

export async function getTutorTuitions(): Promise<TutorSectionData> {
  try {
    const payload = await requestBackend("tuitions/tutor/my")
    return {
      rows: recordsFrom(
        payload,
        "The tuition service returned an invalid tuition list."
      ),
      error: "",
    }
  } catch (cause) {
    return {
      rows: [],
      error:
        cause instanceof Error
          ? cause.message
          : "Could not load your tuitions.",
    }
  }
}

export async function getTutorApplicants(): Promise<TutorSectionData> {
  try {
    const payload = await requestBackend("applications/tutor/my")
    return {
      rows: recordsFrom(
        payload,
        "The tuition service returned an invalid applicant list."
      ),
      error: "",
    }
  } catch (cause) {
    return {
      rows: [],
      error:
        cause instanceof Error
          ? cause.message
          : "Could not load student applications.",
    }
  }
}

export async function getTutorOverview() {
  const [tuitions, applicants] = await Promise.all([
    getTutorTuitions(),
    getTutorApplicants(),
  ])

  return {
    tuitions: tuitions.rows,
    applicants: applicants.rows,
    error: [tuitions.error, applicants.error].filter(Boolean).join(" "),
  }
}
