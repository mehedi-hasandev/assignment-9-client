import Link from "next/link"
import { ArrowRight, BookOpen, GraduationCap, MapPin } from "lucide-react"
import { isApiRecord } from "@/lib/client-api"

type FeaturedTuition = {
  id: string
  title: string
  subject: string
  classLevel: string
  mode: string
  location: string
  tutorName: string
  monthlyFee: number | string | null
}

function isFeaturedTuition(value: unknown): value is FeaturedTuition {
  return (
    isApiRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.subject === "string" &&
    typeof value.classLevel === "string" &&
    typeof value.mode === "string" &&
    typeof value.location === "string" &&
    typeof value.tutorName === "string" &&
    (typeof value.monthlyFee === "number" ||
      typeof value.monthlyFee === "string" ||
      value.monthlyFee === null)
  )
}

async function getFeaturedTuitions(): Promise<
  { tuitions: FeaturedTuition[]; error: "" } | { tuitions: []; error: string }
> {
  const backendUrl = process.env.SERVER_API_URL || "http://localhost:5000"

  try {
    const url = new URL("/tuitions?limit=6", backendUrl)
    const response = await fetch(url, { cache: "no-store" })
    const payload: unknown = await response.json()

    if (!response.ok) {
      const message =
        isApiRecord(payload) && typeof payload.message === "string"
          ? payload.message
          : `The tuition service returned an error (${response.status}).`
      throw new Error(message)
    }

    if (
      !isApiRecord(payload) ||
      !Array.isArray(payload.items) ||
      !payload.items.every(isFeaturedTuition)
    ) {
      throw new Error("The tuition service returned an invalid featured list.")
    }

    return { tuitions: payload.items.slice(0, 6), error: "" }
  } catch (cause) {
    return {
      tuitions: [],
      error:
        cause instanceof Error
          ? cause.message
          : "Could not load featured tuitions.",
    }
  }
}

function feeLabel(fee: number | string | null) {
  if (fee === null || fee === "") return "Fee not specified"
  const amount = typeof fee === "number" ? fee : Number(fee)
  return Number.isFinite(amount)
    ? `৳${amount.toLocaleString("en-US")} / month`
    : `${fee} / month`
}

function modeLabel(mode: string) {
  return mode.toLowerCase().includes("online") ? "Online" : "Offline"
}

export async function FeaturedTuitions() {
  const { tuitions, error } = await getFeaturedTuitions()

  return (
    <section
      aria-labelledby="featured-tuitions-heading"
      className="border-y border-border/60 bg-card/55"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div className="border-l-2 border-primary/30 pl-5">
            <p className="text-sm font-semibold tracking-wide text-primary">
              A good place to start
            </p>
            <h2
              id="featured-tuitions-heading"
              className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Featured Tuitions
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Browse recently approved tuition posts and compare the details
              that matter before you apply.
            </p>
          </div>
          <Link
            href="/tuitions"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            See every tuition
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-7 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            Featured tuitions are unavailable: {error}
          </p>
        ) : tuitions.length === 0 ? (
          <p className="mt-7 rounded-xl border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
            There are no approved tuition posts to show just yet.
          </p>
        ) : (
          <div className="mt-8 grid auto-rows-fr gap-5 sm:grid-cols-2">
            {tuitions.map((tuition) => (
              <article
                key={tuition.id}
                className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="line-clamp-2 min-h-12 text-base leading-6 font-semibold text-card-foreground">
                    {tuition.title}
                  </h3>
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
                    {tuition.subject}
                  </span>
                </div>

                <div className="mt-4 flex-1 space-y-3 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <GraduationCap
                      aria-hidden
                      className="size-4 shrink-0 text-primary"
                    />
                    Class {tuition.classLevel} · {modeLabel(tuition.mode)}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin
                      aria-hidden
                      className="size-4 shrink-0 text-primary"
                    />
                    {tuition.location}
                  </p>
                  <p className="flex items-center gap-2">
                    <BookOpen
                      aria-hidden
                      className="size-4 shrink-0 text-primary"
                    />
                    Tutor:{" "}
                    <span className="truncate font-medium text-foreground">
                      {tuition.tutorName}
                    </span>
                  </p>
                </div>

                <p className="mt-4 font-semibold text-primary">
                  {feeLabel(tuition.monthlyFee)}
                </p>
                <Link
                  href={`/tuitions/${encodeURIComponent(tuition.id)}`}
                  className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
                >
                  View Details
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
