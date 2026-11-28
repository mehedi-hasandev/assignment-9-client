import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export type DashboardRole = "student" | "tutor" | "admin"

export interface DashboardUser {
  id: string
  name: string
  email: string
  image: string | null
  role: DashboardRole
}

export function isDashboardRole(value: unknown): value is DashboardRole {
  return value === "student" || value === "tutor" || value === "admin"
}

export async function getDashboardUser(): Promise<DashboardUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null

  const role = isDashboardRole(session.user.role)
    ? session.user.role
    : "student"

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image ?? null,
    role,
  }
}
