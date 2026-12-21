import { proxyBackendRequest } from "@/lib/backend-proxy"

export function GET(request: Request) {
  return proxyBackendRequest(request, ["tuitions"])
}

export const dynamic = "force-dynamic"
