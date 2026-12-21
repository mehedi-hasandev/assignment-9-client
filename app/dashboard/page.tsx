import { redirect } from "next/navigation"
import { dashboardPath, getDashboardUser } from "@/lib/dashboard-access"

export default async function DashboardIndexPage() {
  const user = await getDashboardUser()

  if (!user) {
    redirect("/sign-in")
  }

  redirect(dashboardPath(user.role))
}
