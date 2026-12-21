import type { ReactNode } from "react"
import { requireDashboardRole } from "@/lib/dashboard-access"

export default async function StudentDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("student")
  return children
}
