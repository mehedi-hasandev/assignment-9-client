export function isApiRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

export class BackendRequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = "BackendRequestError"
  }
}

export async function backendRequest(
  path: string,
  init: RequestInit = {}
): Promise<unknown> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json")
  }

  const response = await fetch(`/api/backend/${path}`, {
    ...init,
    headers,
    cache: "no-store",
    credentials: "same-origin",
  })

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    if (response.ok) return null
  }

  if (!response.ok) {
    const message =
      isApiRecord(payload) &&
      typeof payload.message === "string" &&
      payload.message.trim()
        ? payload.message
        : isApiRecord(payload) &&
            typeof payload.error === "string" &&
            payload.error.trim()
          ? payload.error
          : "The request could not be completed."
    throw new BackendRequestError(message, response.status)
  }

  return payload
}
