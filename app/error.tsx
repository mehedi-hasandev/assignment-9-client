"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    console.error("Page rendering failed", error)
  }, [error])

  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl shadow-primary/10">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          We couldn&apos;t load this page. Try again, or head back to the
          MentorLagbe home page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            onClick={reset}
            className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Try Again
          </Button>
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  )
}
