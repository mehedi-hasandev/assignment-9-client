"use client"

import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock3,
  Crown,
  FileText,
  Search,
  TrendingUp,
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/hooks/use-auth"
import { useStudentApplications } from "@/hooks/use-student-applications"
import { cn } from "@/lib/utils"

const QUICK_ACTIONS = [
  {
    title: "My Applications",
    description: "Check tutor responses and pending requests",
    href: "/dashboard/students/my-applications",
    Icon: FileText,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "Saved Tuitions",
    description: "Return to opportunities you saved",
    href: "/dashboard/students/saved-tuitions",
    Icon: Bookmark,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "Explore Mentors",
    description: "Compare active tuition opportunities",
    href: "/tuitions",
    Icon: Search,
    iconClass: "bg-accent text-primary",
  },
]

export default function StudentDashboardPage() {
  const { user, loading } = useAuth()
  const {
    applications,
    loading: applicationsLoading,
    error: applicationsError,
    retry,
  } = useStudentApplications()
  const applicationCounts = applications.reduce(
    (counts, application) => {
      counts.total += 1
      if (application.status.toLowerCase() === "accepted") counts.accepted += 1
      if (application.status.toLowerCase() === "pending") counts.pending += 1
      return counts
    },
    { total: 0, accepted: 0, pending: 0 }
  )
  const acceptedRate =
    applicationCounts.total === 0
      ? 0
      : Math.round((applicationCounts.accepted / applicationCounts.total) * 100)
  const countsAvailable = !applicationsLoading && !applicationsError
  const stats = [
    {
      label: "Total Applied",
      value: countsAvailable ? applicationCounts.total.toString() : "—",
      description: "Tuition posts you have applied to",
      Icon: FileText,
      iconClass: "bg-accent text-primary",
    },
    {
      label: "Accepted",
      value: countsAvailable ? applicationCounts.accepted.toString() : "—",
      description: "Requests accepted by tutors",
      Icon: CheckCircle2,
      iconClass: "bg-accent text-primary",
      rate: countsAvailable ? `${acceptedRate}% rate` : "Unavailable",
    },
    {
      label: "Pending",
      value: countsAvailable ? applicationCounts.pending.toString() : "—",
      description: "Waiting for a tutor to respond",
      Icon: Clock3,
      iconClass: "bg-accent text-primary",
    },
    {
      label: "Current Plan",
      value: user?.plan.toUpperCase() ?? "—",
      description: "Upgrade to Pro for priority perks",
      Icon: Crown,
      iconClass: "bg-amber-50 text-amber-500",
    },
  ]

  if (loading || !user) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-16 rounded-xl bg-slate-200/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="h-40 rounded-2xl bg-slate-200/70"
            />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-slate-200/70" />
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Welcome back, {user.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Keep an eye on tutor replies, revisit saved listings, and find your
            next tuition opportunity.
          </p>
        </div>
        <Link
          href="/tuitions"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          <Search aria-hidden className="size-4" />
          Browse tuition posts
        </Link>
      </div>

      {applicationsError ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{applicationsError}</span>
          <button
            type="button"
            onClick={retry}
            className="w-fit font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      ) : null}

      <section
        aria-label="Student account statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ label, value, description, Icon, iconClass, rate }) => (
          <article
            key={label}
            className="rounded-[22px] border border-border/80 bg-card p-5 shadow-[0_16px_40px_-34px_rgba(32,26,53,0.38)] sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-muted-foreground">
                {label}
              </h2>
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  iconClass
                )}
              >
                <Icon aria-hidden className="size-[18px]" />
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <p className="text-3xl leading-none font-semibold tracking-tight text-foreground">
                {value}
              </p>
              {rate ? (
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                  {rate}
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          </article>
        ))}
      </section>

      <section className="rounded-[22px] border border-border/80 bg-card p-5 shadow-[0_16px_40px_-34px_rgba(32,26,53,0.38)] sm:p-6">
        <div className="border-b border-border pb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Your next steps
          </h2>
        </div>

        <div className="space-y-3 py-4">
          {QUICK_ACTIONS.map(
            ({ title, description, href, Icon, iconClass }) => (
              <Link
                key={title}
                href={href}
                className="group flex min-h-[62px] items-center gap-3 rounded-xl border border-border px-3 py-3 transition-colors hover:border-primary/25 hover:bg-accent/50 sm:gap-4 sm:px-3.5"
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    iconClass
                  )}
                >
                  <Icon aria-hidden className="size-[17px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-foreground">
                    {title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {description}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                />
              </Link>
            )
          )}
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-primary/15 bg-gradient-to-r from-secondary/50 to-accent/70 p-4 sm:gap-4 sm:p-5">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-primary">
            <TrendingUp aria-hidden className="size-[18px]" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Make your application useful
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
              Add a clear schedule and learning note so tutors can understand
              what support you are looking for.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
