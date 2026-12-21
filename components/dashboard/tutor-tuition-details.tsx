"use client"

import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  Bookmark,
  CalendarDays,
  Check,
  CircleAlert,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Share2,
  Send,
  Star,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { useAuth } from "@/hooks/use-auth"
import { backendRequest, BackendRequestError } from "@/lib/client-api"
import { useStudentApplications } from "@/hooks/use-student-applications"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

type Row = Record<string, unknown>

function text(value: unknown, fallback = "—") {
  return typeof value === "string" && value.trim() ? value : fallback
}

function imageSource(row: Row) {
  const value =
    row.bannerImage ??
    row.bannerUrl ??
    row.imageUrl ??
    row.image ??
    row.thumbnail
  return typeof value === "string" && value.trim() ? value : ""
}

function isOnlineMode(mode: string) {
  return mode.toLowerCase().includes("online")
}

function formatFee(value: unknown) {
  const amount = typeof value === "number" ? value : Number(text(value, ""))
  if (!Number.isFinite(amount)) return "—"

  return `৳${amount.toLocaleString("en-US")}`
}

function formatDate(value: unknown) {
  if (typeof value !== "string" || !value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)
}

function initials(name: string) {
  const normalizedName = name.trim()
  if (!normalizedName || normalizedName === "—") return "T"

  return normalizedName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
}

function statusTone(status: string) {
  const normalized = status.toLowerCase()
  if (normalized === "approved" || normalized === "accepted") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700"
  }
  if (normalized === "rejected") {
    return "border-rose-200 bg-rose-50 text-rose-600"
  }
  if (normalized === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-700"
  }
  return "border-slate-200 bg-slate-50 text-slate-600"
}

function statusDot(status: string) {
  const normalized = status.toLowerCase()
  if (normalized === "approved" || normalized === "accepted") {
    return "bg-emerald-500"
  }
  if (normalized === "rejected") return "bg-rose-500"
  if (normalized === "pending") return "bg-amber-500"
  return "bg-slate-400"
}

function StatusBadge({ status }: { status: string }) {
  const label = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "Pending"

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        statusTone(status)
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", statusDot(status))}
      />
      {label}
    </span>
  )
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
    >
      <ArrowLeft aria-hidden className="size-3.5" />
      {label}
    </Link>
  )
}

function BannerActions() {
  const [saved, setSaved] = React.useState(false)
  const [copied, setCopied] = React.useState(false)

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="absolute top-3 right-3 flex gap-2">
      <button
        type="button"
        onClick={() => void share()}
        title={copied ? "Link copied" : "Copy link"}
        aria-label={copied ? "Link copied" : "Copy link"}
        className="flex size-9 items-center justify-center rounded-full bg-card text-muted-foreground shadow-md transition hover:text-primary"
      >
        <Share2 aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => setSaved((value) => !value)}
        title={saved ? "Saved" : "Save tuition"}
        aria-label={saved ? "Saved" : "Save tuition"}
        aria-pressed={saved}
        className={cn(
          "flex size-9 items-center justify-center rounded-full bg-card shadow-md transition",
          saved ? "text-primary" : "text-muted-foreground hover:text-primary"
        )}
      >
        <Bookmark
          aria-hidden
          className={cn("size-4", saved && "fill-current")}
        />
      </button>
    </div>
  )
}

function Banner({
  src,
  modeLabel,
  location,
}: {
  src: string
  modeLabel: string
  location: string
}) {
  const place =
    location && location !== "Location not specified" ? location : ""

  return (
    <div className="relative aspect-[19/10] w-full overflow-hidden rounded-2xl bg-muted">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        <span
          aria-hidden
          className="flex size-full items-center justify-center bg-gradient-to-br from-secondary to-accent text-primary"
        >
          <BookOpen className="size-10" />
        </span>
      )}
      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/70 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm">
        <MapPin aria-hidden className="size-3" />
        {place ? `${modeLabel} · ${place}` : modeLabel}
      </span>
      <BannerActions />
    </div>
  )
}

function DetailRow({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right text-xs font-semibold text-foreground">
        {children}
      </dd>
    </div>
  )
}

function MentorCard({ name, email }: { name: string; email: string }) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
      >
        {initials(name)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">{name}</p>
        {email ? (
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        ) : null}
      </div>
    </div>
  )
}

function StudentApplicationPanel({
  tuitionId,
  phoneNumber,
  canApply,
}: {
  tuitionId: string
  phoneNumber: string
  canApply: boolean
}) {
  const { applications, loading, error, retry } = useStudentApplications()
  const application = applications.find((item) => item.tuitionId === tuitionId)
  const [phone, setPhone] = React.useState(phoneNumber)
  const [preferredSchedule, setPreferredSchedule] = React.useState("")
  const [note, setNote] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [submitError, setSubmitError] = React.useState("")

  async function submitApplication(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError("")
    setSubmitting(true)

    try {
      await backendRequest("applications", {
        method: "POST",
        body: JSON.stringify({
          tuitionId,
          phoneNumber: phone.trim(),
          preferredSchedule: preferredSchedule.trim(),
          note: note.trim(),
        }),
      })
      setSubmitted(true)
      toast.success("Your application has been submitted.")
      retry()
    } catch (cause) {
      if (cause instanceof BackendRequestError && cause.status === 409) {
        const message = "You have already applied to this tuition."
        setSubmitError(message)
        toast.error(message)
        retry()
      } else {
        const message =
          cause instanceof Error
            ? cause.message
            : "Could not submit your application. Please try again."
        setSubmitError(message)
        toast.error(message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (error) {
    return (
      <div
        role="alert"
        className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-3 text-center text-xs text-destructive"
      >
        <p>{error}</p>
        <button
          type="button"
          onClick={retry}
          className="mt-1 font-semibold underline underline-offset-2"
        >
          Try again
        </button>
      </div>
    )
  }
  if (submitted) {
    return (
      <div
        role="status"
        className="mt-4 rounded-xl border border-primary/20 bg-accent/60 px-3 py-3 text-center text-xs font-medium text-accent-foreground"
      >
        Your application was submitted and is pending review.
      </div>
    )
  }

  if (application) {
    return (
      <div className="mt-4">
        <div className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/20 bg-accent/60 px-3 py-2 text-sm font-medium text-accent-foreground">
          <Check aria-hidden className="size-4" />
          Already Applied ({application.status.toLowerCase()})
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Check your application status on your{" "}
          <Link
            href="/dashboard/students/my-applications"
            className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
          >
            Dashboard
          </Link>
          .
        </p>
      </div>
    )
  }

  if (!canApply) return null

  return (
    <form
      className="mt-4 space-y-3 border-t border-border pt-4"
      onSubmit={submitApplication}
    >
      <h3 className="text-sm font-semibold text-foreground">
        Apply for Tuition
      </h3>
      {loading ? (
        <p className="text-xs text-muted-foreground">
          Checking your existing applications…
        </p>
      ) : null}
      <label
        className="block text-xs font-medium text-foreground"
        htmlFor="application-phone"
      >
        Phone
        <span className="relative mt-1.5 block">
          <Phone
            aria-hidden
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="application-phone"
            name="phoneNumber"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            minLength={5}
            maxLength={40}
            required
            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </span>
      </label>
      <label
        className="block text-xs font-medium text-foreground"
        htmlFor="application-schedule"
      >
        Preferred Schedule
        <span className="relative mt-1.5 block">
          <CalendarClock
            aria-hidden
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="application-schedule"
            name="preferredSchedule"
            value={preferredSchedule}
            onChange={(event) => setPreferredSchedule(event.target.value)}
            maxLength={200}
            placeholder="e.g. Weekdays after 5 PM"
            required
            className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </span>
      </label>
      <label
        className="block text-xs font-medium text-foreground"
        htmlFor="application-note"
      >
        Learning Note
        <textarea
          id="application-note"
          name="note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Share a little about your learning goals."
          className="mt-1.5 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </label>
      {submitError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          {submitError}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={submitting || loading}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Send aria-hidden className="size-4" />
        )}
        {submitting ? "Submitting…" : "Submit Application"}
      </button>
    </form>
  )
}

function SummaryCard({
  tuition,
  mentorEmail,
  studentView,
}: {
  tuition: Row
  mentorEmail: string
  studentView: boolean
}) {
  const { user, loading: authLoading } = useAuth()
  const mode = text(tuition.mode, "Not specified")
  const subject = text(tuition.subject, "Other")
  const classLevel = text(tuition.classLevel, "Not specified")
  const location = text(tuition.location, "")
  const daysPerWeek = text(tuition.daysPerWeek, "—")
  const approvalStatus = text(tuition.approvalStatus, "pending")
  const tutorName = text(tuition.tutorName, "Tutor")
  const mentorName = tutorName === "—" ? "Tutor" : tutorName
  const online = isOnlineMode(mode)

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        Monthly Tuition Fee
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        {formatFee(tuition.monthlyFee)}
        <span className="ml-1 text-sm font-medium text-muted-foreground">
          /month
        </span>
      </p>

      <hr className="my-4 border-border" />

      <dl className="space-y-3">
        <DetailRow label="Subject">{subject}</DetailRow>
        <DetailRow label="Class Level">{classLevel}</DetailRow>
        <DetailRow label="Delivery Mode">
          <span className={online ? "text-primary" : "text-amber-600"}>
            {mode}
          </span>
        </DetailRow>
        <DetailRow label="Location">{location || "—"}</DetailRow>
        <DetailRow label="Weekly Classes">{daysPerWeek}</DetailRow>
        <DetailRow label="Status">
          <StatusBadge status={approvalStatus} />
        </DetailRow>
      </dl>

      <hr className="my-4 border-border" />

      <p className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
        Tuition Mentor
      </p>
      <MentorCard name={mentorName} email={mentorEmail} />
      {!studentView && !user && !authLoading ? (
        <div className="mt-4 rounded-xl border border-border bg-muted/50 px-3 py-3 text-center text-xs text-muted-foreground">
          Only student accounts can apply for tuitions.{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-primary underline underline-offset-2"
          >
            Sign in
          </Link>{" "}
          to continue.
        </div>
      ) : null}
      {(studentView && !authLoading && user?.role !== "student") ||
      (!studentView && user && user.role !== "student") ? (
        <div className="mt-4 rounded-xl border border-border bg-muted/50 px-3 py-3 text-center text-xs font-medium text-muted-foreground">
          Only student accounts can apply for tuitions.
        </div>
      ) : null}
      {user?.role === "student" &&
      (approvalStatus.toLowerCase() !== "approved" ||
        tuition.isActive === false) ? (
        <div className="mt-4 rounded-xl border border-border bg-muted/50 px-3 py-3 text-center text-xs font-medium text-muted-foreground">
          This tuition is not accepting applications.
        </div>
      ) : null}
      {user?.role === "student" && typeof tuition.id === "string" ? (
        <StudentApplicationPanel
          tuitionId={tuition.id}
          phoneNumber={user.phoneNumber}
          canApply={
            approvalStatus.toLowerCase() === "approved" &&
            tuition.isActive !== false
          }
        />
      ) : null}
    </div>
  )
}

function ReviewsCard() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Student reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Feedback from students who have studied with this tutor.
          </p>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-2xl font-semibold text-foreground">0.0</span>
          <div>
            <div aria-hidden className="flex gap-1">
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  className="size-3.5 fill-slate-200 text-slate-200"
                />
              ))}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">0 reviews</p>
          </div>
        </div>
      </div>

      <p className="mt-6 border-t border-border pt-6 text-center text-sm text-muted-foreground">
        No reviews have been added to this tuition yet.
      </p>
    </section>
  )
}

export default function TutorTuitionDetails({
  tuition,
  mentorEmail,
  loadError = "",
  backHref = "/dashboard/tutor/my-tuitions",
  studentView = false,
}: {
  tuition: Row | null
  mentorEmail: string
  loadError?: string
  backHref?: string
  studentView?: boolean
}) {
  const router = useRouter()

  if (!tuition || loadError) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <BackLink
          href={backHref}
          label={
            studentView ? "Back to My Applications" : "Back to All Tuitions"
          }
        />
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-8 text-center sm:px-8"
        >
          <CircleAlert className="mx-auto size-8 text-rose-500" />
          <div>
            <h1 className="text-lg font-semibold text-rose-900">
              Tuition details unavailable
            </h1>
            <p className="mt-1.5 text-sm text-rose-700">
              {loadError || "This tuition post could not be found."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
            >
              <Loader2 aria-hidden className="size-4" />
              Try again
            </button>
            <Link
              href={backHref}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Back to All Tuitions
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const mode = text(tuition.mode, "Not specified")
  const location = text(tuition.location, "")
  const modeLabel = isOnlineMode(mode) ? "Online" : "In-Person"
  const mentorName = text(tuition.tutorName, "Tutor")
  const daysPerWeek = text(tuition.daysPerWeek, "—")

  return (
    <div className="mx-auto w-full max-w-6xl">
      <BackLink
        href={backHref}
        label={studentView ? "Back to My Applications" : "Back to All Tuitions"}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-5">
          <Banner
            src={imageSource(tuition)}
            modeLabel={modeLabel}
            location={location}
          />

          <div>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                {text(tuition.subject, "Other")}
              </span>
              <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                Class {text(tuition.classLevel, "Not specified")}
              </span>
            </div>

            <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
              {text(tuition.title)}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <UserRound aria-hidden className="size-3.5 text-slate-400" />
                Mentor: <span className="font-medium">{mentorName}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock aria-hidden className="size-3.5 text-primary" />
                Schedule: <span className="font-medium">{daysPerWeek}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays aria-hidden className="size-3.5 text-slate-400" />
                Posted:{" "}
                <span className="font-medium">
                  {formatDate(tuition.createdAt)}
                </span>
              </span>
            </div>
          </div>

          <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">
              Tuition overview
            </h2>
            <p className="mt-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
              {text(tuition.description, "No description provided.")}
            </p>
          </section>

          <ReviewsCard />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SummaryCard
            tuition={tuition}
            mentorEmail={mentorEmail}
            studentView={studentView}
          />
        </aside>
      </div>
    </div>
  )
}
