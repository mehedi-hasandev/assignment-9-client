"use client"

import { ExternalLink, Loader2, Search, X } from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { useStudentApplications } from "@/hooks/use-student-applications"
import { backendRequest } from "@/lib/client-api"
import { toast } from "sonner"

function formatFee(value: number | string | null) {
  if (value === null || value === "") return "—"
  if (typeof value === "number") return `৳${value.toLocaleString("en-US")}`

  const trimmed = value.trim()
  if (/^[\$৳]/.test(trimmed)) return trimmed
  const numericValue = Number(trimmed)
  return Number.isFinite(numericValue)
    ? `৳${numericValue.toLocaleString("en-US")}`
    : trimmed
}

function formatDate(value: string | null) {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

function tuitionDetailsHref(tuitionId: string | null) {
  return tuitionId ? `/tuitions/${encodeURIComponent(tuitionId)}` : "/tuitions"
}

export default function StudentApplicationsPage() {
  const { applications, loading, error, retry } = useStudentApplications()
  const [cancellingId, setCancellingId] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState("")

  async function cancelApplication(id: string) {
    if (cancellingId || !window.confirm("Cancel this pending application?")) {
      return
    }

    setCancellingId(id)
    setActionError("")
    try {
      await backendRequest(`applications/${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      retry()
      toast.success("Application cancelled.")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not cancel this application."
      setActionError(message)
      toast.error(message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Your applications
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
            Follow each request from submission through the tutor&apos;s
            response.
          </p>
        </div>
        <Link
          href="/tuitions"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          <Search aria-hidden className="size-4" />
          Find more tuitions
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

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] border-collapse text-left">
            <thead className="bg-muted/60">
              <tr className="border-b border-border">
                <th
                  scope="col"
                  className="w-[32%] px-6 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Tuition Title
                </th>
                <th
                  scope="col"
                  className="w-[14%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Subject
                </th>
                <th
                  scope="col"
                  className="w-[18%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Tutor
                </th>
                <th
                  scope="col"
                  className="w-[10%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Monthly Fee
                </th>
                <th
                  scope="col"
                  className="w-[11%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Applied Date
                </th>
                <th
                  scope="col"
                  className="w-[10%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="w-[9%] px-4 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12">
                    <div
                      aria-label="Loading applications"
                      className="mx-auto h-10 max-w-md animate-pulse rounded-lg bg-slate-100"
                    />
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center">
                    <p role="alert" className="text-sm text-rose-700">
                      {error}
                    </p>
                    <button
                      type="button"
                      onClick={retry}
                      className="mt-3 text-sm font-semibold text-primary hover:text-primary/80 focus-visible:underline focus-visible:outline-none"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-muted-foreground"
                  >
                    You haven&apos;t applied to any tuitions yet.
                  </td>
                </tr>
              ) : (
                applications.map((application) => (
                  <tr
                    key={application.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <Link
                          href={tuitionDetailsHref(application.tuitionId)}
                          className="text-sm leading-5 font-medium text-foreground transition-colors hover:text-primary hover:underline"
                        >
                          {application.tuition.title}
                        </Link>
                        <Link
                          href={tuitionDetailsHref(application.tuitionId)}
                          aria-label={`Find tuition: ${application.tuition.title}`}
                          className="mt-0.5 shrink-0 rounded text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <ExternalLink aria-hidden className="size-3.5" />
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex max-w-full rounded-md bg-accent px-2 py-1 text-xs leading-4 font-medium text-accent-foreground">
                        {application.tuition.subject}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-slate-800">
                        {application.tuition.tutor.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {application.tuition.tutor.email || "Email unavailable"}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-slate-900">
                      {formatFee(application.tuition.monthlyFee)}
                    </td>
                    <td className="px-4 py-4 text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(application.appliedAt)}
                    </td>
                    <td className="px-4 py-4">
                      <ApplicationStatus status={application.status} />
                    </td>
                    <td className="px-4 py-4">
                      {application.status.toLowerCase() === "pending" ? (
                        <button
                          type="button"
                          onClick={() => void cancelApplication(application.id)}
                          disabled={cancellingId !== null}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancellingId === application.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <X className="size-3.5" />
                          )}
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function ApplicationStatus({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase()
  const label =
    normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)
  const accepted = normalizedStatus === "accepted"
  const rejected = normalizedStatus === "rejected"
  const statusClass = accepted
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : rejected
      ? "border-rose-200 bg-rose-50 text-rose-600"
      : normalizedStatus === "pending"
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : "border-slate-200 bg-slate-50 text-slate-600"
  const dotClass = accepted
    ? "bg-emerald-500"
    : rejected
      ? "bg-rose-500"
      : normalizedStatus === "pending"
        ? "bg-amber-500"
        : "bg-slate-400"

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusClass}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  )
}
