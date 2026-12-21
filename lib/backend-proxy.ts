import { auth } from "@/lib/auth"

const backendBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.SERVER_API_URL ||
  "http://localhost:5000"

function requiresAdmin(method: string, pathSegments: string[]) {
  const path = pathSegments.join("/")
  const userRoleUpdate =
    pathSegments.length === 3 &&
    pathSegments[0] === "users" &&
    Boolean(pathSegments[1]) &&
    pathSegments[2] === "role"
  const tuitionApprovalUpdate =
    pathSegments.length === 3 &&
    pathSegments[0] === "tuitions" &&
    Boolean(pathSegments[1]) &&
    pathSegments[2] === "approval"
  return (
    (method === "GET" &&
      ["users", "payments", "tuitions/admin/all"].includes(path)) ||
    (method === "PATCH" && (userRoleUpdate || tuitionApprovalUpdate))
  )
}

export async function proxyBackendRequest(
  request: Request,
  pathSegments: string[]
) {
  const path = pathSegments.join("/")
  const publicTuitionRead =
    request.method === "GET" && pathSegments.join("/") === "tuitions"

  try {
    const session = await auth.api.getSession({ headers: request.headers })
    if (!session && !publicTuitionRead) {
      return Response.json(
        { message: "Please sign in to continue." },
        { status: 401 }
      )
    }

    if (
      session &&
      requiresAdmin(request.method, pathSegments) &&
      session.user.role !== "admin"
    ) {
      return Response.json(
        { message: "Admin access is required." },
        { status: 403 }
      )
    }

    if (
      request.method !== "GET" &&
      request.method !== "HEAD" &&
      new URL(request.url).origin !== request.headers.get("origin")
    ) {
      return Response.json(
        { message: "Cross-origin requests are not allowed." },
        { status: 403 }
      )
    }

    const upstreamUrl = new URL(
      pathSegments.map((segment) => encodeURIComponent(segment)).join("/"),
      `${backendBaseUrl.replace(/\/+$/, "")}/`
    )
    upstreamUrl.search = new URL(request.url).search

    const headers = new Headers()
    const cookie = request.headers.get("cookie")
    const contentType = request.headers.get("content-type")
    if (cookie) headers.set("cookie", cookie)
    if (contentType) headers.set("content-type", contentType)
    headers.set("accept", "application/json")
    if (session) {
      const { token } = await auth.api.getToken({ headers: request.headers })
      headers.set("authorization", `Bearer ${token}`)
    }

    const body =
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : await request.arrayBuffer()

    const upstream = await fetch(upstreamUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    })
    const responseHeaders = new Headers()
    const responseType = upstream.headers.get("content-type")
    if (responseType) responseHeaders.set("content-type", responseType)
    responseHeaders.set("cache-control", "no-store")

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    })
  } catch (error) {
    console.error(`Backend request failed: ${request.method} /${path}`, error)
    return Response.json(
      { message: "The service is temporarily unavailable. Please try again." },
      { status: 502 }
    )
  }
}
