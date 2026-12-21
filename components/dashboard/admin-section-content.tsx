"use client"

import {
  ArrowRight,
  BookOpen,
  Check,
  CircleAlert,
  CreditCard,
  Clock3,
  DollarSign,
  GraduationCap,
  Loader2,
  UsersRound,
  X,
} from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { ThemedSelect } from "@/components/ui/themed-select"
import { backendRequest, isApiRecord } from "@/lib/client-api"
import { toast } from "sonner"

type AdminSection = "overview" | "users" | "tuitions" | "transactions"
type Row = Record<string, unknown>

const ADMIN_CONTROLS = [
  {
    title: "Manage Users",
    description: "Review accounts and permissions",
    href: "/dashboard/admin/users",
    Icon: UsersRound,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "Tuition Moderation",
    description: "Approve or reject new posts",
    href: "/dashboard/admin/tuitions",
    Icon: BookOpen,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "Transactions",
    description: "Review subscription records",
    href: "/dashboard/admin/transactions",
    Icon: CreditCard,
    iconClass: "bg-accent text-primary",
  },
]

function recordsFrom(value: unknown): Row[] {
  if (!Array.isArray(value) || !value.every(isApiRecord)) {
    throw new Error("The server returned an invalid list.")
  }
  return value
}

function text(value: unknown, fallback = "—") {
  return typeof value === "string" && value.trim() ? value : fallback
}

function rowId(row: Row) {
  const id = row.id ?? row._id
  return typeof id === "string" || typeof id === "number" ? String(id) : ""
}

function firstText(row: Row, keys: string[], fallback = "—") {
  for (const key of keys) {
    const value = row[key]
    if (typeof value === "string" && value.trim()) return value
  }
  return fallback
}

function amountValue(value: unknown) {
  const amount =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN
  return Number.isFinite(amount) ? amount : null
}

function successfulRevenue(payments: Row[]) {
  const totals = new Map<string, number>()

  for (const payment of payments) {
    const status = text(
      payment.status ?? payment.paymentStatus,
      ""
    ).toLowerCase()
    if (
      status &&
      ![
        "succeeded",
        "paid",
        "complete",
        "completed",
        "success",
        "active",
      ].includes(status)
    ) {
      continue
    }

    const amount = amountValue(payment.amount)
    if (amount === null) {
      throw new Error("A payment record contains an invalid amount.")
    }

    const currency = text(payment.currency, "USD").toUpperCase()
    if (!/^[A-Z]{3}$/.test(currency)) {
      throw new Error("A payment record contains an invalid currency.")
    }
    totals.set(currency, (totals.get(currency) ?? 0) + amount)
  }

  if (totals.size === 0) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(0)
  }

  return [...totals.entries()]
    .map(([currency, amount]) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }).format(amount)
    )
    .join(" · ")
}

export default function AdminSectionContent({
  section,
}: {
  section: AdminSection
}) {
  if (section === "overview") return <AdminOverview />
  return <AdminRecords key={section} section={section} />
}

function AdminOverview() {
  const [stats, setStats] = React.useState<{
    totalUsers: number
    totalTutors: number
    pendingTuitions: number
    approvedTuitions: number
    totalStripeRevenue: string
  } | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [attempt, setAttempt] = React.useState(0)

  React.useEffect(() => {
    let active = true
    async function loadStats() {
      setLoading(true)
      setStats(null)
      setError("")
      try {
        const [usersPayload, tuitionsPayload, paymentsPayload] =
          await Promise.all([
            backendRequest("users"),
            backendRequest("tuitions/admin/all"),
            backendRequest("payments"),
          ])
        const users = recordsFrom(usersPayload)
        const tuitions = recordsFrom(tuitionsPayload)
        const payments = recordsFrom(paymentsPayload)
        if (active) {
          setStats({
            totalUsers: users.length,
            totalTutors: users.filter(
              (user) => text(user.role, "").toLowerCase() === "tutor"
            ).length,
            pendingTuitions: tuitions.filter(
              (tuition) =>
                text(tuition.approvalStatus, "pending").toLowerCase() ===
                "pending"
            ).length,
            approvedTuitions: tuitions.filter(
              (tuition) =>
                text(tuition.approvalStatus, "pending").toLowerCase() ===
                "approved"
            ).length,
            totalStripeRevenue: successfulRevenue(payments),
          })
          setError("")
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load admin statistics."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadStats()
    return () => {
      active = false
    }
  }, [attempt])

  const cards = [
    {
      key: "totalUsers",
      label: "Total Users",
      value: stats?.totalUsers.toLocaleString("en-US") ?? "—",
      description: "Registered students and mentors",
      Icon: UsersRound,
    },
    {
      key: "totalTutors",
      label: "Total Tutors",
      value: stats?.totalTutors.toLocaleString("en-US") ?? "—",
      description: "Tutors registered on the platform",
      Icon: GraduationCap,
    },
    {
      key: "pendingTuitions",
      label: "Pending Tuitions",
      value: stats?.pendingTuitions.toLocaleString("en-US") ?? "—",
      description:
        stats?.pendingTuitions === 0
          ? `${stats.approvedTuitions.toLocaleString("en-US")} approved listings · No reviews pending`
          : "Awaiting moderation checks",
      badge:
        stats?.pendingTuitions === 0
          ? "All Clear"
          : stats
            ? `${stats.approvedTuitions} approved`
            : null,
      Icon: Clock3,
    },
    {
      key: "totalStripeRevenue",
      label: "Total Revenue",
      value: stats?.totalStripeRevenue ?? "—",
      description: "Cumulative Stripe subscription volume",
      Icon: DollarSign,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="mb-7">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Platform overview
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          A quick view of your community, tuition moderation queue, and
          subscription activity.
        </p>
      </header>
      {error ? (
        <ErrorMessage message={error} retry={() => setAttempt((n) => n + 1)} />
      ) : null}
      <section
        aria-label="Platform statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map(({ key, label, value, description, Icon, badge }) => (
          <article
            key={key}
            className="rounded-[22px] border border-border/80 bg-card p-5 shadow-[0_16px_40px_-34px_rgba(32,26,53,0.38)] sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-muted-foreground">
                {label}
              </h2>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
            </div>
            <div className="mt-4 flex min-h-9 items-center justify-between gap-2">
              <p className="truncate text-3xl font-semibold tracking-tight text-foreground">
                {loading ? "—" : value}
              </p>
              {badge && !loading ? (
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  {badge}
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          </article>
        ))}
      </section>

      <section
        aria-label="Admin controls"
        className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
      >
        {ADMIN_CONTROLS.map(({ title, description, href, Icon, iconClass }) => (
          <Link
            key={title}
            href={href}
            className="group flex min-h-[86px] items-center gap-3 rounded-[22px] border border-border/80 bg-card px-4 py-4 transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:gap-4 sm:px-5"
          >
            <span
              aria-hidden
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
            >
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900">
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
        ))}
      </section>
    </div>
  )
}

function AdminRecords({
  section,
}: {
  section: Exclude<AdminSection, "overview">
}) {
  const [rows, setRows] = React.useState<Row[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [actionError, setActionError] = React.useState("")
  const [busyId, setBusyId] = React.useState("")
  const [attempt, setAttempt] = React.useState(0)
  const endpoint =
    section === "users"
      ? "users"
      : section === "tuitions"
        ? "tuitions/admin/all"
        : "payments"
  const title =
    section === "users"
      ? "Users"
      : section === "tuitions"
        ? "Tuitions"
        : "Transactions"

  React.useEffect(() => {
    let active = true
    async function loadRows() {
      setLoading(true)
      setError("")
      try {
        const result = recordsFrom(await backendRequest(endpoint))
        if (active) {
          setRows(result)
          setError("")
        }
      } catch (cause) {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : `Could not load ${title}.`
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadRows()
    return () => {
      active = false
    }
  }, [attempt, endpoint, title])

  async function updateUserRole(id: string, role: string) {
    if (!id) {
      setActionError("This user record is missing an id.")
      return
    }
    if (busyId) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`users/${encodeURIComponent(id)}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      })
      setRows((current) =>
        current.map((row) => (rowId(row) === id ? { ...row, role } : row))
      )
      toast.success("User role updated.")
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : "Could not update this user."
      setActionError(message)
      toast.error(message)
    } finally {
      setBusyId("")
    }
  }

  async function setTuitionApproval(id: string, approvalStatus: string) {
    if (!id) {
      setActionError("This tuition record is missing an id.")
      return
    }
    if (busyId) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}/approval`, {
        method: "PATCH",
        body: JSON.stringify({ approvalStatus }),
      })
      setRows((current) =>
        current.map((row) =>
          rowId(row) === id ? { ...row, approvalStatus } : row
        )
      )
      toast.success(
        approvalStatus === "approved"
          ? "Tuition approved."
          : "Tuition rejected."
      )
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not update this tuition."
      setActionError(message)
      toast.error(message)
    } finally {
      setBusyId("")
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {section === "users"
            ? "Review account details and update platform roles."
            : section === "tuitions"
              ? "Review submitted listings and make moderation decisions."
              : "Review subscription transactions recorded by the platform."}
        </p>
      </header>
      {error ? (
        <ErrorMessage message={error} retry={() => setAttempt((n) => n + 1)} />
      ) : null}
      {actionError ? (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {actionError}
        </p>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {loading ? (
          <div className="flex min-h-56 items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : error ? null : rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted-foreground">
            No {title.toLowerCase()} found.
          </p>
        ) : section === "users" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Plan</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const id = rowId(row)
                  return (
                    <tr key={id || text(row.email)} className="text-slate-700">
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {text(row.name)}
                      </td>
                      <td className="px-5 py-4">{text(row.email)}</td>
                      <td className="px-5 py-4 capitalize">
                        {text(row.plan, "free")}
                      </td>
                      <td className="px-5 py-4">
                        <ThemedSelect
                          label={`Role for ${text(row.name, text(row.email))}`}
                          value={text(row.role, "student").toLowerCase()}
                          disabled={busyId !== "" || !id}
                          onChange={(role) => void updateUserRole(id, role)}
                          options={[
                            { value: "student", label: "Student" },
                            { value: "tutor", label: "Tutor" },
                            { value: "admin", label: "Admin" },
                          ]}
                          className="h-9 min-w-32 rounded-lg bg-background px-2 text-xs capitalize"
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : section === "tuitions" ? (
          <div className="divide-y divide-slate-100">
            {rows.map((row) => {
              const id = rowId(row)
              const approvalStatus = text(row.approvalStatus, "pending")
              const normalizedStatus = approvalStatus.toLowerCase()
              const approvalLabel =
                normalizedStatus.charAt(0).toUpperCase() +
                normalizedStatus.slice(1)
              return (
                <article
                  key={id || text(row.title)}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h2 className="font-semibold text-slate-900">
                      {id ? (
                        <Link
                          href={`/tuitions/${encodeURIComponent(id)}`}
                          aria-label={`View details for ${text(row.title)}`}
                          className="rounded-sm transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {text(row.title)}
                        </Link>
                      ) : (
                        text(row.title)
                      )}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {text(row.subject)} · {text(row.tutorName)} ·{" "}
                      {text(row.location)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 capitalize">
                      {approvalLabel}
                    </span>
                    {normalizedStatus !== "approved" ? (
                      <button
                        type="button"
                        disabled={busyId !== "" || !id}
                        onClick={() => void setTuitionApproval(id, "approved")}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busyId === id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Check className="size-3.5" />
                        )}
                        Approve
                      </button>
                    ) : null}
                    {normalizedStatus !== "rejected" ? (
                      <button
                        type="button"
                        disabled={busyId !== "" || !id}
                        onClick={() => void setTuitionApproval(id, "rejected")}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        {busyId === id ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <X className="size-3.5" />
                        )}
                        Reject
                      </button>
                    ) : null}
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">User Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Plan Name</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Transaction ID</th>
                  <th className="px-5 py-3 font-medium">Payment Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const user = isApiRecord(row.user) ? row.user : {}
                  const userName =
                    firstText(row, ["userName", "customerName", "name"], "") ||
                    firstText(user, ["name"])
                  const email =
                    firstText(row, ["email", "customerEmail"], "") ||
                    firstText(user, ["email"])
                  const role = (
                    firstText(row, ["role", "userRole", "customerRole"], "") ||
                    firstText(user, ["role"])
                  ).toLowerCase()
                  const transactionId = firstText(row, [
                    "transactionId",
                    "stripeTransactionId",
                    "paymentIntentId",
                    "stripePaymentIntentId",
                    "paymentId",
                    "stripeSessionId",
                    "sessionId",
                  ])
                  const paymentDate =
                    row.paymentDate ??
                    row.paidAt ??
                    row.createdAt ??
                    row.timestamp ??
                    row.date

                  return (
                    <tr
                      key={rowId(row) || transactionId}
                      className="text-slate-700"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {userName}
                      </td>
                      <td className="px-5 py-4">{email}</td>
                      <td className="px-5 py-4 capitalize">{role}</td>
                      <td className="px-5 py-4 capitalize">
                        {firstText(row, [
                          "planName",
                          "subscriptionPlan",
                          "plan",
                        ])}
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {formatAmount(row.amount, row.currency)}
                      </td>
                      <td className="max-w-48 truncate px-5 py-4 text-xs text-muted-foreground">
                        {transactionId}
                      </td>
                      <td className="px-5 py-4">{formatDate(paymentDate)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function ErrorMessage({
  message,
  retry,
}: {
  message: string
  retry: () => void
}) {
  return (
    <div
      role="alert"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <span className="flex items-center gap-2">
        <CircleAlert className="size-4 shrink-0" />
        {message}
      </span>
      <button
        type="button"
        onClick={retry}
        className="font-semibold underline underline-offset-2"
      >
        Try again
      </button>
    </div>
  )
}

function formatAmount(value: unknown, currencyValue: unknown) {
  const amount = amountValue(value)
  const currency = text(currencyValue, "USD").toUpperCase()
  if (amount === null) return `${currency} ${text(value)}`
  if (!/^[A-Z]{3}$/.test(currency)) {
    return `${currency} ${amount.toLocaleString("en-US")}`
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(value: unknown) {
  if (
    typeof value !== "string" &&
    typeof value !== "number" &&
    !(value instanceof Date)
  ) {
    return "—"
  }
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date)
}
