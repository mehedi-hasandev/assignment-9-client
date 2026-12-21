"use client"

import { ArrowUpRight, Bookmark, Loader2, Search, Trash2 } from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { useStudentSavedTuitions } from "@/hooks/use-student-saved-tuitions"
import { backendRequest } from "@/lib/client-api"
import { toast } from "sonner"

function formatFee(value: number | string | null) {
  if (value === null || value === "") return null
  if (typeof value === "number") return `৳${value.toLocaleString("en-US")}`

  const trimmed = value.trim()
  if (/^[\$৳]/.test(trimmed)) return trimmed
  const numericValue = Number(trimmed)
  return Number.isFinite(numericValue)
    ? `৳${numericValue.toLocaleString("en-US")}`
    : trimmed
}

function formatSavedAt(value: string | null) {
  if (!value) return null

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

export default function StudentSavedTuitionsPage() {
  const { savedTuitions, loading, error, retry } = useStudentSavedTuitions()
  const [removingId, setRemovingId] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState("")

  async function removeSavedTuition(id: string) {
    if (removingId) return

    setRemovingId(id)
    setActionError("")
    try {
      await backendRequest(`saved-tuitions/${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      retry()
      toast.success("Tuition removed from saved items.")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not remove this tuition."
      setActionError(message)
      toast.error(message)
    } finally {
      setRemovingId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Saved tuition posts
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            Keep the opportunities you want to compare or return to later in one
            place.
          </p>
        </div>
        <Link
          href="/tuitions"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          <Search aria-hidden className="size-4" />
          Explore tuitions
        </Link>
      </div>

      {actionError ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {actionError}
        </p>
      ) : null}

      {error ? (
        <section
          role="alert"
          className="flex min-h-[310px] flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-6 py-10 text-center shadow-sm"
        >
          <p className="text-sm text-rose-700">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Try again
          </button>
        </section>
      ) : loading ? (
        <section
          aria-label="Loading saved tuitions"
          className="min-h-[310px] animate-pulse rounded-2xl border border-border bg-card shadow-sm"
        />
      ) : savedTuitions.length === 0 ? (
        <section className="flex min-h-[310px] flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-sm">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
            <Bookmark aria-hidden className="size-7" />
          </span>
          <h2 className="mt-5 text-lg font-semibold text-foreground">
            Your shortlist is empty
          </h2>
          <p className="mt-2 max-w-md text-sm leading-5 text-muted-foreground">
            Save tuition posts while browsing and they will be collected here
            for easy comparison.
          </p>
          <Link
            href="/tuitions"
            className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
          >
            <Search aria-hidden className="size-4" />
            Browse Tuitions
          </Link>
        </section>
      ) : (
        <section
          aria-label="Your saved tuitions"
          className="grid auto-rows-fr gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {savedTuitions.map(({ id, savedAt, tuition }) => {
            const fee = formatFee(tuition.monthlyFee)
            const savedDate = formatSavedAt(savedAt)

            return (
              <article
                key={id}
                className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/25 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex max-w-full rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                    {tuition.subject}
                  </span>
                  <Bookmark
                    aria-hidden
                    className="size-4 shrink-0 fill-amber-100 text-amber-600"
                  />
                </div>
                <h2 className="mt-4 text-base leading-6 font-semibold text-foreground">
                  {tuition.title}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Tutor: {tuition.tutorName}
                </p>
                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {fee ?? "Fee not listed"}
                    </p>
                    {savedDate ? (
                      <p className="mt-1 text-xs text-slate-400">
                        Saved {savedDate}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void removeSavedTuition(id)}
                      disabled={removingId !== null}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removingId === id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      Remove
                    </button>
                    <Link
                      href="/tuitions"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      Explore
                      <ArrowUpRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}
