"use client"

import { ArrowRight, Loader2 } from "lucide-react"
import * as React from "react"
import { useAuth } from "@/hooks/use-auth"
import { createCheckoutSession } from "@/lib/payments"
import { cn } from "@/lib/utils"

export default function ProUpgradeButton({
  role,
  label = "Upgrade to Pro",
  className,
}: {
  role: "student" | "tutor"
  label?: string
  className?: string
}) {
  const { user, loading: authLoading } = useAuth()
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")

  async function upgrade() {
    if (authLoading || loading) return
    if (!user || user.role !== role) {
      setError("Sign in with the correct account to start checkout.")
      return
    }
    if (user.plan === "pro") return

    setLoading(true)
    setError("")
    try {
      const checkout = await createCheckoutSession()
      window.location.assign(checkout.url)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not start checkout."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void upgrade()}
        disabled={authLoading || loading || user?.plan === "pro"}
        className={cn(
          "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
          className
        )}
      >
        {loading ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : null}
        {authLoading
          ? "Checking account..."
          : loading
            ? "Opening checkout..."
            : user?.plan === "pro"
              ? "Pro plan active"
              : label}
        {!loading && user?.plan !== "pro" ? (
          <ArrowRight aria-hidden className="size-4" />
        ) : null}
      </button>
      {error ? (
        <p role="alert" className="text-xs leading-5 text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  )
}
