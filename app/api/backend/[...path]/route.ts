import { proxyBackendRequest } from "@/lib/backend-proxy"

type BackendRouteContext = {
  params: Promise<{ path: string[] }>
}

async function handle(request: Request, context: BackendRouteContext) {
  const { path } = await context.params
  if (!path.length) {
    return Response.json(
      { message: "Backend endpoint not found." },
      { status: 404 }
    )
  }

  return proxyBackendRequest(request, path)
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const DELETE = handle
export const dynamic = "force-dynamic"
