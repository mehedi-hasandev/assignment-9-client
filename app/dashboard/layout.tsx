import { Suspense } from "react"
import { redirect } from "next/navigation"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getDashboardUser } from "@/lib/dashboard-access"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getDashboardUser()

  if (!user) {
    redirect("/sign-in")
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen animate-pulse bg-background" aria-hidden />
      }
    >
      <DashboardShell user={user}>{children}</DashboardShell>
    </Suspense>
  )
}
