"use client"

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock,
  Crown,
  Eye,
  Globe2,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Power,
  Trash2,
  Upload,
  UsersRound,
  X,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import ProUpgradeButton from "@/components/dashboard/pro-upgrade-button"
import {
  BackendRequestError,
  backendRequest,
  isApiRecord,
} from "@/lib/client-api"
import {
  CLASS_LEVEL_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  MODE_OPTIONS,
  SUBJECT_OPTIONS,
} from "@/lib/tuition-options"
import { uploadImage } from "@/lib/image-upload"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

type TutorSection = "overview" | "post-tuition" | "my-tuitions" | "applicants"
type Row = Record<string, unknown>

type TuitionFormValues = {
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  monthlyFee: string
  daysPerWeek: string
  description: string
}

const EMPTY_FORM: TuitionFormValues = {
  title: "",
  subject: SUBJECT_OPTIONS[0],
  classLevel: CLASS_LEVEL_OPTIONS[0],
  mode: "Online",
  location: "",
  monthlyFee: "",
  daysPerWeek: DAYS_PER_WEEK_OPTIONS[2],
  description: "",
}

function text(value: unknown, fallback = "—") {
  return typeof value === "string" && value.trim() ? value : fallback
}

function rowId(row: Row) {
  return text(row.id, "")
}

function formText(value: unknown) {
  return typeof value === "string" ? value : ""
}

function feeValue(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value)
  if (typeof value === "string" && value.trim()) return value.trim()
  return ""
}

function formatFee(value: unknown) {
  const amount = typeof value === "number" ? value : Number(formText(value))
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
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "S"
  )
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

function withCurrentOption(options: readonly string[], value: string) {
  return value && !options.includes(value) ? [value, ...options] : options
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

export default function TutorSectionContent({
  section,
  initialTuitions = [],
  initialApplicants = [],
  initialError = "",
  userName = "Tutor",
  plan = "free",
  initialPostCount = null,
}: {
  section: TutorSection
  initialTuitions?: Row[]
  initialApplicants?: Row[]
  initialError?: string
  userName?: string
  plan?: "free" | "pro"
  initialPostCount?: number | null
}) {
  if (section === "post-tuition") {
    return <PostTuitionForm plan={plan} initialPostCount={initialPostCount} />
  }
  if (section === "my-tuitions") {
    return (
      <TutorTuitions
        initialRows={initialTuitions}
        initialError={initialError}
      />
    )
  }
  if (section === "applicants") {
    return (
      <TutorApplicants
        initialRows={initialApplicants}
        initialError={initialError}
      />
    )
  }
  return (
    <TutorOverview
      initialTuitions={initialTuitions}
      initialApplicants={initialApplicants}
      initialError={initialError}
      userName={userName}
      plan={plan}
    />
  )
}

function PostTuitionForm({
  plan,
  initialPostCount,
}: {
  plan: "free" | "pro"
  initialPostCount: number | null
}) {
  const router = useRouter()
  const [postCount, setPostCount] = React.useState(initialPostCount)
  const [values, setValues] = React.useState<TuitionFormValues>(EMPTY_FORM)
  const [bannerImage, setBannerImage] = React.useState("")
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const [message, setMessage] = React.useState("")
  const atFreePlanLimit =
    plan === "free" && postCount !== null && postCount >= 2

  function updateField(key: keyof TuitionFormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleBannerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError("")
    try {
      setBannerImage(await uploadImage(file))
    } catch (cause) {
      const message =
        cause instanceof TypeError
          ? "Could not reach ImgBB. Check your internet connection and try again."
          : cause instanceof Error
            ? cause.message
            : "The image could not be uploaded."
      setError(message)
      toast.error(message)
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setMessage("")

    const description = values.description.trim()
    const monthlyFee = Number(values.monthlyFee)
    if (!values.title.trim()) {
      setError("Please enter a tuition title.")
      setSaving(false)
      return
    }
    if (!values.location.trim()) {
      setError("Please enter a location or online platform.")
      setSaving(false)
      return
    }
    if (atFreePlanLimit) {
      setError("You have reached the free-plan limit of 2 tuition posts.")
      setSaving(false)
      return
    }

    if (description.length < 50) {
      setError("Description must be at least 50 characters.")
      setSaving(false)
      return
    }
    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      setError("Please enter a valid monthly fee.")
      setSaving(false)
      return
    }

    try {
      await backendRequest("tuitions", {
        method: "POST",
        body: JSON.stringify({
          title: values.title.trim(),
          subject: values.subject,
          classLevel: values.classLevel,
          mode: values.mode,
          location: values.location.trim(),
          monthlyFee,
          daysPerWeek: values.daysPerWeek,
          bannerImage: bannerImage || undefined,
          description,
          approvalStatus: "pending",
        }),
      })
      setMessage(
        "Tuition submitted. It will appear in the marketplace after admin approval."
      )
      toast.success("Tuition submitted for admin approval.")
      setPostCount((count) => (count === null ? null : count + 1))
      setValues(EMPTY_FORM)
      setBannerImage("")
      router.refresh()
    } catch (cause) {
      const requestError = cause instanceof BackendRequestError ? cause : null
      const isPlanLimit =
        requestError?.status === 403 &&
        /(free|plan|limit|maximum|2 tuition)/i.test(requestError.message)
      const message = isPlanLimit
        ? "You have reached the free-plan limit of 2 tuition posts."
        : cause instanceof Error
          ? cause.message
          : "Could not post this tuition."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Share a tuition opportunity
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Add the subject, schedule, fee, and learning details students need. An
          administrator reviews each post before it appears publicly.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-8"
      >
        <div className="space-y-5">
          <FormInput
            id="tuition-title"
            label="Tuition Title"
            value={values.title}
            onChange={(value) => updateField("title", value)}
            placeholder="e.g. Master HSC Higher Mathematics & Calculus"
            required
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FormSelect
              id="tuition-subject"
              label="Subject"
              value={values.subject}
              onChange={(value) => updateField("subject", value)}
              options={SUBJECT_OPTIONS}
              required
            />
            <FormSelect
              id="tuition-class"
              label="Class Level"
              value={values.classLevel}
              onChange={(value) => updateField("classLevel", value)}
              options={CLASS_LEVEL_OPTIONS}
              required
            />
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-slate-700">
              Tuition Mode <span className="text-rose-500">*</span>
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-x-8 gap-y-3">
              {MODE_OPTIONS.map((mode) => (
                <label
                  key={mode}
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    type="radio"
                    name="tuition-mode"
                    value={mode}
                    checked={values.mode === mode}
                    onChange={(event) =>
                      updateField("mode", event.target.value)
                    }
                    className="size-4 accent-teal-600"
                  />
                  {mode === "Online"
                    ? "Online (Zoom / Meet)"
                    : "Offline (In-Person / Home Visit)"}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormInput
              id="tuition-monthly-fee"
              label="Monthly Fee (BDT)"
              value={values.monthlyFee}
              onChange={(value) => updateField("monthlyFee", value)}
              type="number"
              min="1"
              prefix="৳"
              placeholder="e.g., 4500"
              required
            />
            <FormSelect
              id="tuition-days"
              label="Days Per Week"
              value={values.daysPerWeek}
              onChange={(value) => updateField("daysPerWeek", value)}
              options={DAYS_PER_WEEK_OPTIONS}
              required
            />
          </div>

          <FormInput
            id="tuition-location"
            label="Location / Online Platform"
            value={values.location}
            onChange={(value) => updateField("location", value)}
            placeholder="e.g., Dhanmondi, Dhaka or Zoom"
            required
          />

          <div>
            <span className="text-sm font-medium text-slate-700">
              Banner Image
            </span>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label
                className={cn(
                  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 text-sm font-medium text-foreground/80 transition hover:border-primary/40 hover:text-primary",
                  uploading && "pointer-events-none opacity-60"
                )}
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {uploading ? "Uploading..." : "Upload Image (ImgBB)"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(event) => void handleBannerChange(event)}
                />
              </label>
              {bannerImage ? (
                <div className="flex items-center gap-2">
                  <TuitionThumbnail
                    src={bannerImage}
                    className="h-10 w-16 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => setBannerImage("")}
                    className="text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <label htmlFor="tuition-description" className="block">
            <span className="flex items-center justify-between gap-3 text-sm font-medium text-slate-700">
              <span>
                Tuition Description <span className="text-rose-500">*</span>
              </span>
              <span className="text-xs font-normal text-slate-400">
                {values.description.length} / min 50 chars
              </span>
            </span>
            <textarea
              id="tuition-description"
              value={values.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              rows={6}
              minLength={50}
              required
              placeholder="Describe what students will learn, your teaching methodology, prerequisites, and expected outcomes..."
              className="mt-2 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10"
            />
          </label>

          {error ? <InlineError message={error} /> : null}
          {message ? (
            <p
              role="status"
              className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
            >
              {message}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link
              href="/dashboard/tutor/my-tuitions"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium text-foreground transition hover:bg-muted"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {saving ? "Submitting..." : "Submit Tuition Post"}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

const TUTOR_CONTROLS = [
  {
    title: "Post a tuition",
    description: "Share a new subject and schedule",
    href: "/dashboard/tutor/post-tuition",
    Icon: Plus,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "My tuition posts",
    description: "Update details or manage availability",
    href: "/dashboard/tutor/my-tuitions",
    Icon: BookOpen,
    iconClass: "bg-accent text-primary",
  },
  {
    title: "Applications",
    description: "Review and respond to students",
    href: "/dashboard/tutor/applicants",
    Icon: UsersRound,
    iconClass: "bg-accent text-primary",
  },
]

function StatCard({
  label,
  value,
  description,
  Icon,
  iconClass,
  badge,
}: {
  label: string
  value: string
  description: string
  Icon: typeof BookOpen
  iconClass: string
  badge?: React.ReactNode
}) {
  return (
    <article className="rounded-[22px] border border-border/80 bg-card p-5 shadow-[0_16px_40px_-34px_rgba(32,26,53,0.38)]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="pt-1 text-sm font-medium text-muted-foreground">
          {label}
        </h2>
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            iconClass
          )}
        >
          <Icon className="size-5" />
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <p className="text-3xl leading-none font-semibold tracking-tight text-foreground">
          {value}
        </p>
        {badge}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{description}</p>
    </article>
  )
}

function TutorOverview({
  initialTuitions,
  initialApplicants,
  initialError,
  userName,
  plan,
}: {
  initialTuitions: Row[]
  initialApplicants: Row[]
  initialError: string
  userName: string
  plan: "free" | "pro"
}) {
  const router = useRouter()
  const isPro = plan === "pro"

  const totalTuitions = initialTuitions.length
  const activeApproved = initialTuitions.filter(
    (tuition) =>
      tuition.isActive !== false &&
      String(tuition.approvalStatus).toLowerCase() === "approved"
  ).length
  const totalApplicants = initialApplicants.length

  const cards = [
    {
      label: "Total Tuitions Posted",
      value: String(totalTuitions),
      description: isPro
        ? "Unlimited posts unlocked"
        : "Free plan allows up to 2 posts",
      Icon: BookOpen,
      iconClass: "bg-accent text-primary",
      badge: isPro ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100 ring-inset">
          <Crown aria-hidden className="size-3" />
          Pro
        </span>
      ) : null,
    },
    {
      label: "Active/Approved Tuitions",
      value: String(activeApproved),
      description: "Publicly listed and accepting students",
      Icon: CheckCircle2,
      iconClass: "bg-accent text-primary",
      badge: null,
    },
    {
      label: "Total Applicants Received",
      value: String(totalApplicants),
      description: "Interested students applied across all posts",
      Icon: UsersRound,
      iconClass: "bg-accent text-primary",
      badge: null,
    },
    {
      label: "Current Plan",
      value: isPro ? "PRO" : "FREE",
      description: isPro
        ? "Priority listing in searches"
        : "Upgrade for priority listing",
      Icon: Crown,
      iconClass: "bg-amber-50 text-amber-500",
      badge: null,
    },
  ]

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Your tutor overview
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Welcome back, {userName}. Review your listings, applicant activity,
            and plan at a glance.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          <Plus aria-hidden className="size-4" />
          Post New Tuition
        </Link>
      </div>

      {initialError ? (
        <InlineError message={initialError} retry={() => router.refresh()} />
      ) : null}

      <section
        aria-label="Tutor account statistics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-foreground">
          Manage your listings
        </h2>

        <div className="mt-4 space-y-3">
          {TUTOR_CONTROLS.map(
            ({ title, description, href, Icon, iconClass }) => (
              <Link
                key={title}
                href={href}
                className="group flex min-h-[64px] items-center gap-4 rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/25 hover:bg-accent/50"
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-lg",
                    iconClass
                  )}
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
            )
          )}
        </div>
      </section>

      {isPro ? (
        <div className="mt-6 rounded-2xl border border-primary/20 bg-accent px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <Crown
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-amber-500"
            />
            <div>
              <h3 className="text-sm font-semibold text-primary">
                Pro Member Active
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                You have unlimited tuition postings and verified tutor badge
                enabled across the platform.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Crown
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-amber-500"
              />
              <div>
                <h3 className="text-sm font-semibold text-amber-900">
                  Upgrade to Pro
                </h3>
                <p className="mt-1 text-sm leading-6 text-amber-800/80">
                  Free tutors can create up to 2 tuition posts. Upgrade for
                  unlimited postings and the verified tutor badge.
                </p>
              </div>
            </div>
            <ProUpgradeButton
              role="tutor"
              label="Upgrade — $15/month"
              className="h-9 shrink-0 rounded-lg bg-amber-500 text-xs hover:bg-amber-600"
            />
          </div>
        </div>
      )}
    </div>
  )
}

function TutorTuitions({
  initialRows,
  initialError,
}: {
  initialRows: Row[]
  initialError: string
}) {
  const router = useRouter()
  const [rows, setRows] = React.useState<Row[]>(initialRows)
  const [rowsSource, setRowsSource] = React.useState(initialRows)
  const [error, setError] = React.useState(initialError)
  const [errorSource, setErrorSource] = React.useState(initialError)
  const [actionError, setActionError] = React.useState("")
  const [busyId, setBusyId] = React.useState("")
  const [editing, setEditing] = React.useState<Row | null>(null)

  if (rowsSource !== initialRows) {
    setRowsSource(initialRows)
    setRows(initialRows)
  }
  if (errorSource !== initialError) {
    setErrorSource(initialError)
    setError(initialError)
  }

  async function toggleActive(row: Row) {
    const id = rowId(row)
    if (!id || busyId) return
    const active = row.isActive !== false

    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !active }),
      })
      setRows((current) =>
        current.map((item) =>
          rowId(item) === id ? { ...item, isActive: !active } : item
        )
      )
      toast.success(active ? "Tuition closed." : "Tuition activated.")
      router.refresh()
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

  async function deleteTuition(id: string) {
    if (busyId || !window.confirm("Delete this tuition post?")) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      setRows((current) => current.filter((row) => rowId(row) !== id))
      toast.success("Tuition post deleted.")
      router.refresh()
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not delete this tuition."
      setActionError(message)
      toast.error(message)
    } finally {
      setBusyId("")
    }
  }

  function handleSaved(id: string, updates: Row) {
    setRows((current) =>
      current.map((row) => (rowId(row) === id ? { ...row, ...updates } : row))
    )
    setEditing(null)
    router.refresh()
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Your tuition posts
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Update post details, check approval status, or close a listing when
            you are no longer accepting applications.
          </p>
        </div>
        <Link
          href="/dashboard/tutor/post-tuition"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          <Plus aria-hidden className="size-4" />
          Post New Tuition
        </Link>
      </div>

      {error ? (
        <InlineError message={error} retry={() => router.refresh()} />
      ) : null}
      {actionError ? <InlineError message={actionError} /> : null}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {error ? null : rows.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <BookOpen className="size-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No tuitions posted yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Create your first tuition post and it will appear here for review.
            </p>
            <Link
              href="/dashboard/tutor/post-tuition"
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-3.5" />
              Post New Tuition
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead className="bg-muted/60">
                <tr className="border-b border-border">
                  <TableHeading className="w-[30%]">Tuition</TableHeading>
                  <TableHeading className="w-[19%]">
                    Subject &amp; Level
                  </TableHeading>
                  <TableHeading className="w-[13%]">Monthly Fee</TableHeading>
                  <TableHeading className="w-[14%]">
                    Approval Status
                  </TableHeading>
                  <TableHeading className="w-[13%]">Active Status</TableHeading>
                  <TableHeading className="w-[11%] text-right">
                    Actions
                  </TableHeading>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => {
                  const id = rowId(row)
                  const active = row.isActive !== false
                  const approvalStatus = text(row.approvalStatus, "pending")
                  const mode = text(row.mode, "Not specified")
                  const location = text(row.location, "")
                  const title = text(row.title)
                  const detailsHref = id
                    ? `/dashboard/tutor/tuitions/${encodeURIComponent(id)}`
                    : ""

                  return (
                    <tr
                      key={id || text(row.title)}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {detailsHref ? (
                            <Link
                              href={detailsHref}
                              aria-label={`View details for ${title}`}
                              className="group flex min-w-0 items-center gap-3"
                            >
                              <TuitionThumbnail
                                src={imageSource(row)}
                                className="h-12 w-[72px] shrink-0 rounded-lg"
                              />
                              <span className="max-w-[250px] truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-primary">
                                {title}
                              </span>
                            </Link>
                          ) : (
                            <div className="flex min-w-0 items-center gap-3">
                              <TuitionThumbnail
                                src={imageSource(row)}
                                className="h-12 w-[72px] shrink-0 rounded-lg"
                              />
                              <span className="max-w-[250px] truncate text-sm font-semibold text-slate-900">
                                {title}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 pl-[84px] text-xs text-muted-foreground">
                          {isOnlineMode(mode) ? (
                            <Globe2 className="size-3.5 text-primary" />
                          ) : (
                            <MapPin className="size-3.5 text-amber-600" />
                          )}
                          {isOnlineMode(mode) ? "Online" : location || mode}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex max-w-full rounded-md bg-accent px-2 py-1 text-xs font-medium text-primary">
                          {text(row.subject, "Other")}
                        </span>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          Class {text(row.classLevel, "Not specified")}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                        {formatFee(row.monthlyFee)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={approvalStatus} />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          disabled={busyId !== ""}
                          onClick={() => void toggleActive(row)}
                          className={cn(
                            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
                            active
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-border bg-muted text-muted-foreground hover:bg-accent"
                          )}
                        >
                          {busyId === id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Power className="size-3.5" />
                          )}
                          {active ? "Active" : "Closed"}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <IconButton
                            label="View tuition"
                            disabled={!id}
                            onClick={() =>
                              router.push(
                                `/dashboard/tutor/tuitions/${encodeURIComponent(id)}`
                              )
                            }
                          >
                            <Eye className="size-4" />
                          </IconButton>
                          <IconButton
                            label="Edit tuition"
                            onClick={() => setEditing(row)}
                          >
                            <Pencil className="size-4" />
                          </IconButton>
                          <IconButton
                            label="Delete tuition"
                            tone="danger"
                            disabled={busyId !== ""}
                            onClick={() => void deleteTuition(id)}
                          >
                            {busyId === id ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Trash2 className="size-4" />
                            )}
                          </IconButton>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing ? (
        <EditTuitionDialog
          tuition={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  )
}

function TutorApplicants({
  initialRows,
  initialError,
}: {
  initialRows: Row[]
  initialError: string
}) {
  const router = useRouter()
  const [rows, setRows] = React.useState<Row[]>(initialRows)
  const [rowsSource, setRowsSource] = React.useState(initialRows)
  const [error, setError] = React.useState(initialError)
  const [errorSource, setErrorSource] = React.useState(initialError)
  const [actionError, setActionError] = React.useState("")
  const [busyId, setBusyId] = React.useState("")

  if (rowsSource !== initialRows) {
    setRowsSource(initialRows)
    setRows(initialRows)
  }
  if (errorSource !== initialError) {
    setErrorSource(initialError)
    setError(initialError)
  }

  async function updateApplication(id: string, status: string) {
    if (busyId) return
    setBusyId(id)
    setActionError("")
    try {
      await backendRequest(`applications/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })
      setRows((current) =>
        current.map((row) => (rowId(row) === id ? { ...row, status } : row))
      )
      toast.success(
        status === "accepted"
          ? "Application accepted."
          : "Application rejected."
      )
      router.refresh()
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not update the application."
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
          Review applications
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          See each student&apos;s contact details, preferred schedule, and note
          before accepting or declining an application.
        </p>
      </header>

      {error ? (
        <InlineError message={error} retry={() => router.refresh()} />
      ) : null}
      {actionError ? <InlineError message={actionError} /> : null}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {error ? null : rows.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <UsersRound className="size-8 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No student applications yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Applications to your tuition posts will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] border-collapse text-left">
              <thead className="bg-muted/60">
                <tr className="border-b border-border">
                  <TableHeading className="w-[20%]">Student</TableHeading>
                  <TableHeading className="w-[20%]">Contact Info</TableHeading>
                  <TableHeading className="w-[24%]">
                    Tuition Course
                  </TableHeading>
                  <TableHeading className="w-[14%]">
                    Schedule &amp; Note
                  </TableHeading>
                  <TableHeading className="w-[12%]">Status</TableHeading>
                  <TableHeading className="w-[10%] text-right">
                    Actions
                  </TableHeading>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const id = rowId(row)
                  const student = isApiRecord(row.student) ? row.student : {}
                  const tuition = isApiRecord(row.tuition) ? row.tuition : {}
                  const name = text(student.name, "Student")
                  const email = text(student.email, "")
                  const phone =
                    text(row.phoneNumber, "") ||
                    text(student.phoneNumber, "") ||
                    text(student.phone, "")
                  const status = text(row.status, "pending")
                  const pending = status.toLowerCase() === "pending"
                  const schedule =
                    text(row.preferredSchedule, "") || text(row.schedule, "")
                  const note = text(row.note, "")

                  return (
                    <tr
                      key={id || `${name}-${email}`}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <StudentAvatar name={name} />
                          <div className="min-w-0">
                            <p className="max-w-[180px] truncate text-sm font-semibold text-foreground">
                              {name}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Applied {formatDate(row.appliedAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          <p className="flex items-center gap-1.5">
                            <Mail className="size-3.5 shrink-0" />
                            <span className="max-w-[210px] truncate">
                              {email || "—"}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="size-3.5 shrink-0" />
                            {phone || "—"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="max-w-[250px] truncate text-sm font-medium text-foreground">
                          {text(tuition.title, "Tuition")}
                        </p>
                        <p className="mt-1 text-xs font-medium text-primary">
                          {text(tuition.subject, "—")}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          <p className="flex items-start gap-1.5">
                            <Clock className="mt-0.5 size-3.5 shrink-0" />
                            <span>
                              <span className="font-medium text-foreground">
                                Preferred:
                              </span>{" "}
                              {schedule || "Flexible timing"}
                            </span>
                          </p>
                          <p className="line-clamp-2">
                            <span className="font-medium text-foreground">
                              Note:
                            </span>{" "}
                            {note || "No note provided"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-6 py-4">
                        {pending ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                void updateApplication(id, "accepted")
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {busyId === id ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Check className="size-3.5" />
                              )}
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={busyId !== ""}
                              onClick={() =>
                                void updateApplication(id, "rejected")
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              <X className="size-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <p className="text-right text-xs font-medium text-slate-400">
                            Responded
                          </p>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function TableHeading({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <th
      scope="col"
      className={cn(
        "px-6 py-4 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
        className
      )}
    >
      {children}
    </th>
  )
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

function TuitionThumbnail({
  src,
  className,
}: {
  src: string
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center bg-muted bg-cover bg-center text-muted-foreground",
        className
      )}
      style={src ? { backgroundImage: `url("${src}")` } : undefined}
    >
      {src ? null : <BookOpen className="size-4" />}
    </span>
  )
}

function StudentAvatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
      )}
    >
      {initials(name)}
    </span>
  )
}

function IconButton({
  label,
  children,
  onClick,
  disabled,
  tone = "default",
}: {
  label: string
  children: React.ReactNode
  onClick: () => void
  disabled?: boolean
  tone?: "default" | "danger"
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        tone === "danger"
          ? "hover:bg-rose-50 hover:text-rose-600"
          : "hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}

function FormInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  prefix,
  required = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  min?: string
  prefix?: string
  required?: boolean
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium text-foreground">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="relative mt-2">
        {prefix ? (
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400">
            {prefix}
          </span>
        ) : null}
        <input
          id={id}
          type={type}
          min={min}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          className={cn(
            "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10",
            prefix && "pl-7"
          )}
        />
      </div>
    </label>
  )
}

function FormSelect({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  required?: boolean
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium text-foreground">
        {label}
        {required ? <span className="text-rose-500"> *</span> : null}
      </span>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          className="h-11 w-full appearance-none rounded-xl border border-input bg-background px-3 pr-9 text-sm text-foreground outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </label>
  )
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  React.useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", closeOnEscape)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      window.removeEventListener("keydown", closeOnEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto p-4 py-10 sm:items-center">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-xl rounded-2xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

function EditTuitionDialog({
  tuition,
  onClose,
  onSaved,
}: {
  tuition: Row
  onClose: () => void
  onSaved: (id: string, updates: Row) => void
}) {
  const id = rowId(tuition)
  const [values, setValues] = React.useState<TuitionFormValues>({
    title: formText(tuition.title),
    subject: text(tuition.subject, SUBJECT_OPTIONS[0]),
    classLevel: text(tuition.classLevel, CLASS_LEVEL_OPTIONS[0]),
    mode: text(tuition.mode, "Online"),
    location: text(tuition.location, ""),
    monthlyFee: feeValue(tuition.monthlyFee),
    daysPerWeek: text(tuition.daysPerWeek, DAYS_PER_WEEK_OPTIONS[2]),
    description: formText(tuition.description),
  })
  const [bannerImage, setBannerImage] = React.useState(imageSource(tuition))
  const [uploading, setUploading] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")

  function updateField(key: keyof TuitionFormValues, value: string) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleBannerChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError("")
    try {
      setBannerImage(await uploadImage(file))
      toast.success("Banner image uploaded.")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "The image could not be uploaded."
      setError(message)
      toast.error(message)
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!id) {
      setError("This tuition record is missing an id.")
      return
    }

    const monthlyFee = Number(values.monthlyFee)
    if (!Number.isFinite(monthlyFee) || monthlyFee <= 0) {
      setError("Please enter a valid monthly fee.")
      return
    }
    if (!values.title.trim() || !values.location.trim()) {
      setError("Please enter a tuition title and location.")
      return
    }
    if (values.description.trim().length < 50) {
      setError("Description must be at least 50 characters.")
      return
    }

    const updates = {
      title: values.title.trim(),
      subject: values.subject,
      classLevel: values.classLevel,
      mode: values.mode,
      location: values.location.trim(),
      monthlyFee,
      daysPerWeek: values.daysPerWeek,
      description: values.description.trim(),
      bannerImage,
    }

    setSaving(true)
    setError("")
    try {
      await backendRequest(`tuitions/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      })
      onSaved(id, updates)
      toast.success("Tuition details updated.")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not update this tuition."
      setError(message)
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Edit Tuition" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormInput
          id="edit-title"
          label="Tuition Title"
          value={values.title}
          onChange={(value) => updateField("title", value)}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            id="edit-subject"
            label="Subject"
            value={values.subject}
            onChange={(value) => updateField("subject", value)}
            options={withCurrentOption(SUBJECT_OPTIONS, values.subject)}
            required
          />
          <FormSelect
            id="edit-class"
            label="Class Level"
            value={values.classLevel}
            onChange={(value) => updateField("classLevel", value)}
            options={withCurrentOption(CLASS_LEVEL_OPTIONS, values.classLevel)}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormSelect
            id="edit-mode"
            label="Tuition Mode"
            value={values.mode}
            onChange={(value) => updateField("mode", value)}
            options={withCurrentOption(MODE_OPTIONS, values.mode)}
            required
          />
          <FormInput
            id="edit-fee"
            label="Monthly Fee (BDT)"
            value={values.monthlyFee}
            onChange={(value) => updateField("monthlyFee", value)}
            type="number"
            min="1"
            prefix="৳"
            required
          />
        </div>
        <FormInput
          id="edit-location"
          label="Location / Online Platform"
          value={values.location}
          onChange={(value) => updateField("location", value)}
          required
        />
        <FormSelect
          id="edit-days"
          label="Days Per Week"
          value={values.daysPerWeek}
          onChange={(value) => updateField("daysPerWeek", value)}
          options={withCurrentOption(DAYS_PER_WEEK_OPTIONS, values.daysPerWeek)}
          required
        />
        <div>
          <span className="text-sm font-medium text-slate-700">
            Banner Image
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <label
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-background px-4 text-sm font-medium text-foreground/80 transition hover:border-primary/40 hover:text-primary",
                uploading && "pointer-events-none opacity-60"
              )}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {uploading ? "Uploading..." : "Change Image (ImgBB)"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => void handleBannerChange(event)}
              />
            </label>
            {bannerImage ? (
              <div className="flex items-center gap-2">
                <TuitionThumbnail
                  src={bannerImage}
                  className="h-10 w-16 rounded-md"
                />
                <button
                  type="button"
                  onClick={() => setBannerImage("")}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700"
                >
                  Remove
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <label htmlFor="edit-description" className="block">
          <span className="text-sm font-medium text-slate-700">
            Tuition Description <span className="text-rose-500">*</span>
          </span>
          <textarea
            id="edit-description"
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={4}
            minLength={50}
            required
            className="mt-2 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-ring focus:ring-4 focus:ring-ring/10"
          />
        </label>

        {error ? <InlineError message={error} /> : null}

        <div className="flex justify-end gap-3 border-t border-border pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : null}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function InlineError({
  message,
  retry,
}: {
  message: string
  retry?: () => void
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
      {retry ? (
        <button
          type="button"
          onClick={retry}
          className="font-semibold underline underline-offset-2"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}
