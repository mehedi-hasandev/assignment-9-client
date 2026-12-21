"use client"

import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CircleAlert,
  GraduationCap,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
} from "lucide-react"
import Link from "next/link"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { ThemedSelect } from "@/components/ui/themed-select"
import { useAuth } from "@/hooks/use-auth"
import { backendRequest, isApiRecord } from "@/lib/client-api"
import { toast } from "sonner"
import {
  CLASS_LEVEL_OPTIONS,
  MODE_OPTIONS,
  SUBJECT_OPTIONS,
} from "@/lib/tuition-options"

type Tuition = {
  id: string
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  tutorName: string
  monthlyFee: number | string | null
  description: string
}

type StudentActions = {
  userId: string
  savedRecords: Map<string, string>
  appliedIds: Set<string>
}

const EMPTY_SAVED_RECORDS = new Map<string, string>()
const EMPTY_APPLIED_IDS = new Set<string>()
const PAGE_SIZE = 12

type TuitionBrowserProps = {
  initialQuery: string
  initialSubject: string
}

function isTuition(value: unknown): value is Tuition {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "subject" in value &&
    typeof value.subject === "string" &&
    "classLevel" in value &&
    typeof value.classLevel === "string" &&
    "mode" in value &&
    typeof value.mode === "string" &&
    "location" in value &&
    typeof value.location === "string" &&
    "tutorName" in value &&
    typeof value.tutorName === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "monthlyFee" in value &&
    (typeof value.monthlyFee === "number" ||
      typeof value.monthlyFee === "string" ||
      value.monthlyFee === null)
  )
}

function normalize(value: string) {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "")
}

export default function TuitionBrowser({
  initialQuery,
  initialSubject,
}: TuitionBrowserProps) {
  const { user, loading: authLoading } = useAuth()
  const [tuitions, setTuitions] = React.useState<Tuition[]>([])
  const [searchText, setSearchText] = React.useState(initialQuery)
  const [query, setQuery] = React.useState(initialQuery)
  const [subject, setSubject] = React.useState(initialSubject)
  const [classLevel, setClassLevel] = React.useState("")
  const [mode, setMode] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [totalTuitions, setTotalTuitions] = React.useState(0)
  const [totalPages, setTotalPages] = React.useState(0)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [retry, setRetry] = React.useState(0)
  const [studentActions, setStudentActions] = React.useState<StudentActions>({
    userId: "",
    savedRecords: EMPTY_SAVED_RECORDS,
    appliedIds: EMPTY_APPLIED_IDS,
  })
  const [busyAction, setBusyAction] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState("")
  const studentId = user?.role === "student" ? user.id : null
  const savedRecords =
    studentActions.userId === studentId
      ? studentActions.savedRecords
      : EMPTY_SAVED_RECORDS
  const appliedIds =
    studentActions.userId === studentId
      ? studentActions.appliedIds
      : EMPTY_APPLIED_IDS
  const selectedSubject =
    SUBJECT_OPTIONS.find((value) => normalize(value) === normalize(subject)) ??
    ""

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadTuitions() {
      setLoading(true)
      setError("")

      try {
        const searchParams = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_SIZE),
        })
        if (query.trim()) searchParams.set("q", query.trim())
        if (selectedSubject) searchParams.set("subject", selectedSubject)
        if (classLevel) searchParams.set("classLevel", classLevel)
        if (mode) searchParams.set("mode", mode)

        const response = await fetch(`/api/tuitions?${searchParams}`, {
          cache: "no-store",
          signal: controller.signal,
        })
        const result: unknown = await response.json()

        if (!response.ok) {
          const message =
            typeof result === "object" &&
            result !== null &&
            "message" in result &&
            typeof result.message === "string"
              ? result.message
              : typeof result === "object" &&
                  result !== null &&
                  "error" in result &&
                  typeof result.error === "string"
                ? result.error
                : "Unable to load tuition listings. Please try again."
          throw new Error(message)
        }

        if (
          !isApiRecord(result) ||
          !Array.isArray(result.items) ||
          !result.items.every(isTuition) ||
          typeof result.total !== "number" ||
          typeof result.page !== "number" ||
          typeof result.pages !== "number"
        ) {
          throw new Error("The tuition listings response was not valid.")
        }

        setTuitions(result.items)
        setTotalTuitions(result.total)
        setTotalPages(result.pages)
      } catch (cause) {
        if (controller.signal.aborted) return
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load tuition listings. Please try again."
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadTuitions()
    return () => controller.abort()
  }, [classLevel, mode, page, query, retry, selectedSubject])

  React.useEffect(() => {
    if (authLoading || !studentId) return

    const currentStudentId = studentId
    const controller = new AbortController()

    async function loadStudentActions() {
      try {
        const [savedPayload, applicationsPayload] = await Promise.all([
          backendRequest("saved-tuitions/student/my", {
            signal: controller.signal,
          }),
          backendRequest("applications/student/my", {
            signal: controller.signal,
          }),
        ])

        if (
          !Array.isArray(savedPayload) ||
          !Array.isArray(applicationsPayload)
        ) {
          throw new Error("Could not load your saved and applied tuitions.")
        }

        const saved = new Map<string, string>()
        for (const record of savedPayload) {
          if (
            isApiRecord(record) &&
            typeof record.id === "string" &&
            isApiRecord(record.tuition) &&
            typeof record.tuition.id === "string"
          ) {
            saved.set(record.tuition.id, record.id)
          }
        }

        const applied = new Set<string>()
        for (const application of applicationsPayload) {
          if (
            isApiRecord(application) &&
            typeof application.tuitionId === "string"
          ) {
            applied.add(application.tuitionId)
          }
        }

        setStudentActions({
          userId: currentStudentId,
          savedRecords: saved,
          appliedIds: applied,
        })
        setActionError("")
      } catch (cause) {
        if (!controller.signal.aborted) {
          setActionError(
            cause instanceof Error
              ? cause.message
              : "Could not load your saved and applied tuitions."
          )
        }
      }
    }

    void loadStudentActions()
    return () => controller.abort()
  }, [authLoading, studentId])

  function resetFilters() {
    setSearchText("")
    setQuery("")
    setSubject("")
    setClassLevel("")
    setMode("")
    setPage(1)
    window.history.replaceState(null, "", "/tuitions")
  }

  async function toggleSaved(tuitionId: string) {
    if (busyAction || user?.role !== "student") return

    const savedRecordId = savedRecords.get(tuitionId)
    setBusyAction(`saved:${tuitionId}`)
    setActionError("")
    try {
      if (savedRecordId) {
        await backendRequest(
          `saved-tuitions/${encodeURIComponent(savedRecordId)}`,
          {
            method: "DELETE",
          }
        )
        setStudentActions((current) => {
          const next = new Map(
            current.userId === user.id ? current.savedRecords : []
          )
          next.delete(tuitionId)
          return {
            userId: user.id,
            savedRecords: next,
            appliedIds:
              current.userId === user.id
                ? current.appliedIds
                : EMPTY_APPLIED_IDS,
          }
        })
        toast.success("Tuition removed from saved items.")
      } else {
        const result = await backendRequest("saved-tuitions", {
          method: "POST",
          body: JSON.stringify({ tuitionId }),
        })
        if (!isApiRecord(result) || typeof result.id !== "string") {
          throw new Error("The save request returned an invalid response.")
        }
        const savedRecordId = result.id
        setStudentActions((current) => ({
          userId: user.id,
          savedRecords: new Map(
            current.userId === user.id ? current.savedRecords : []
          ).set(tuitionId, savedRecordId),
          appliedIds:
            current.userId === user.id ? current.appliedIds : EMPTY_APPLIED_IDS,
        }))
        toast.success("Tuition saved.")
      }
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not update saved tuitions."
      setActionError(message)
      toast.error(message)
    } finally {
      setBusyAction(null)
    }
  }

  async function applyToTuition(tuitionId: string) {
    if (busyAction || user?.role !== "student") return

    setBusyAction(`applied:${tuitionId}`)
    setActionError("")
    try {
      await backendRequest("applications", {
        method: "POST",
        body: JSON.stringify({ tuitionId }),
      })
      setStudentActions((current) => ({
        userId: user.id,
        savedRecords:
          current.userId === user.id
            ? current.savedRecords
            : EMPTY_SAVED_RECORDS,
        appliedIds: new Set(
          current.userId === user.id ? current.appliedIds : []
        ).add(tuitionId),
      }))
      toast.success("Your application has been submitted.")
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not submit your application."
      setActionError(message)
      toast.error(message)
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:pt-14">
        <header className="mb-8 max-w-2xl border-l-2 border-primary/30 pl-5">
          <span className="inline-flex rounded-lg border border-primary/20 bg-accent px-3 py-1 text-[11px] font-semibold tracking-wide text-accent-foreground uppercase">
            Find a learning match
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Find a tuition that fits
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
            Search approved tuition posts by subject, class level, and learning
            mode. Compare the details, then apply when the fit feels right.
          </p>
        </header>

        <section
          aria-label="Search and filter tuitions"
          className="rounded-[22px] border border-border/80 bg-card p-4 shadow-[0_16px_42px_-34px_rgba(32,26,53,0.35)] sm:p-5"
        >
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              setQuery(searchText.trim())
              setPage(1)
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search tuitions</span>
              <Search
                aria-hidden
                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search by tuition title, subject, or keyword..."
                className="h-10 w-full rounded-xl border border-input bg-background pl-9 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/10"
              />
            </label>
            <Button
              type="submit"
              className="h-10 rounded-xl bg-primary px-5 text-primary-foreground hover:bg-primary/90"
            >
              <Search className="size-4" />
              Search
            </Button>
          </form>

          <div className="my-3 border-t border-border" />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <FilterSelect
              id="tuition-subject"
              label="Subject"
              value={selectedSubject}
              onChange={(value) => {
                setSubject(value)
                setPage(1)
              }}
              options={SUBJECT_OPTIONS}
              placeholder="All Subjects"
            />
            <FilterSelect
              id="tuition-level"
              label="Class Level"
              value={classLevel}
              onChange={(value) => {
                setClassLevel(value)
                setPage(1)
              }}
              options={CLASS_LEVEL_OPTIONS}
              placeholder="All Levels"
            />
            <FilterSelect
              id="tuition-mode"
              label="Mode"
              value={mode}
              onChange={(value) => {
                setMode(value)
                setPage(1)
              }}
              options={MODE_OPTIONS}
              placeholder="All Modes"
            />
            <div className="flex flex-col justify-end">
              <span className="mb-1.5 text-xs font-medium text-muted-foreground">
                &nbsp;
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-10 rounded-xl border-border text-foreground"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </Button>
            </div>
          </div>
        </section>

        <div
          className="mt-7 mb-6 text-xs text-muted-foreground"
          aria-live="polite"
          aria-atomic="true"
        >
          Showing{" "}
          {loading
            ? "…"
            : totalTuitions === 0
              ? 0
              : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, totalTuitions)}`}{" "}
          of {loading ? "…" : totalTuitions} tuitions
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
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-card px-5 text-center">
            <CircleAlert className="size-8 text-destructive" />
            <p role="alert" className="mt-3 max-w-md text-sm text-destructive">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRetry((value) => value + 1)}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : loading ? (
          <div
            className="flex min-h-64 items-center justify-center rounded-2xl border border-dashed border-border bg-card/70"
            aria-label="Loading tuitions"
          >
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : tuitions.length === 0 ? (
          <div className="flex min-h-[272px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/70 px-5 text-center">
            <BookOpen className="size-9 text-muted-foreground" />
            <h2 className="mt-3 text-sm font-semibold text-foreground">
              No tuition posts match those filters
            </h2>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Try a broader search or remove one of the selected filters.
            </p>
            <Button
              type="button"
              onClick={resetFilters}
              className="mt-4 h-9 rounded-xl bg-primary px-4 text-xs text-primary-foreground hover:bg-primary/90"
            >
              <RotateCcw className="size-3.5" />
              Clear All Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2">
              {tuitions.map((tuition) => (
                <article
                  key={tuition.id}
                  className="flex h-full flex-col rounded-[22px] border border-border/80 bg-card p-5 shadow-[0_18px_45px_-36px_rgba(32,26,53,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_50px_-32px_rgba(120,56,197,0.18)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-h-12 text-base leading-6 font-semibold text-foreground">
                      <Link
                        href={`/tuitions/${encodeURIComponent(tuition.id)}`}
                        className="rounded-sm transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {tuition.title}
                      </Link>
                    </h2>
                    <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                      {tuition.subject}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-muted-foreground">
                    {tuition.description ||
                      "See the tuition details and contact the tutor through an application."}
                  </p>
                  <div className="mt-4 flex-1 space-y-2 border-t border-border pt-4 text-sm text-muted-foreground">
                    <p className="flex items-center gap-2">
                      <GraduationCap className="size-4 text-primary" />
                      {tuition.classLevel} · {tuition.mode}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="size-4 text-primary" />
                      {tuition.location}
                    </p>
                    <p>
                      Tutor:{" "}
                      <span className="font-medium text-foreground">
                        {tuition.tutorName}
                      </span>
                    </p>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-primary">
                    {tuition.monthlyFee == null
                      ? "Fee not specified"
                      : `৳${tuition.monthlyFee} / month`}
                  </p>
                  {user?.role === "student" ? (
                    <div className="mt-auto flex gap-2 border-t border-border pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => void toggleSaved(tuition.id)}
                        disabled={busyAction !== null}
                        className="h-9 flex-1 rounded-lg border-border text-xs"
                      >
                        {savedRecords.has(tuition.id) ? (
                          <BookmarkCheck className="size-4 text-primary" />
                        ) : (
                          <Bookmark className="size-4" />
                        )}
                        {busyAction === `saved:${tuition.id}`
                          ? "Saving..."
                          : savedRecords.has(tuition.id)
                            ? "Saved"
                            : "Save"}
                      </Button>
                      <Button
                        type="button"
                        onClick={() => void applyToTuition(tuition.id)}
                        disabled={
                          busyAction !== null || appliedIds.has(tuition.id)
                        }
                        className="h-9 flex-1 rounded-lg bg-primary text-xs text-primary-foreground hover:bg-primary/90"
                      >
                        {appliedIds.has(tuition.id) ? (
                          <>
                            <Check className="size-4" />
                            Applied
                          </>
                        ) : busyAction === `applied:${tuition.id}` ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Applying...
                          </>
                        ) : (
                          "Apply Now"
                        )}
                      </Button>
                    </div>
                  ) : !user && !authLoading ? (
                    <Link
                      href="/sign-in"
                      className="mt-auto inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      Sign in to apply
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
            {totalPages > 1 ? (
              <nav
                aria-label="Tuition results pages"
                className="mt-7 flex items-center justify-center gap-3"
              >
                <Button
                  type="button"
                  variant="outline"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </main>
  )
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <ThemedSelect
        id={id}
        label={label}
        value={value}
        onChange={onChange}
        options={options.map((option) => ({ value: option, label: option }))}
        placeholder={placeholder}
        className="h-10 rounded-xl bg-slate-50 text-slate-800 aria-expanded:bg-white"
      />
    </div>
  )
}
