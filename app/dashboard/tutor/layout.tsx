import type { ReactNode } from "react"
import { requireDashboardRole } from "@/lib/dashboard-access"

export default async function TutorDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("tutor")
  return children
}
