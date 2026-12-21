"use client"

import {
  ArrowRight,
  Check,
  GraduationCap,
  type LucideIcon,
  Sparkles,
  Users,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { createCheckoutSession } from "@/lib/payments"
import { cn } from "@/lib/utils"

const BRAND_GRADIENT = "bg-primary"

const BRAND_TEXT_GRADIENT = "text-primary"

type Audience = "tutor" | "student"

type PlanFeature = {
  label: string
  highlight?: boolean
}

type Plan = {
  name: string
  description: string
  price: string
  href: string
  features: PlanFeature[]
}

const PLANS: Record<Audience, { free: Plan; pro: Plan }> = {
  tutor: {
    free: {
      name: "Free Tutor",
      description:
        "The essentials for starting a tutor profile and publishing your first tuition posts.",
      price: "$0",
      href: "/sign-up?plan=free&role=tutor",
      features: [
        { label: "Up to 2 tuition posts" },
        { label: "Standard tutor profile & bio" },
        { label: "Receive student application alerts" },
        { label: "Standard support" },
      ],
    },
    pro: {
      name: "Pro Tutor",
      description:
        "More room to publish tuition posts and improve your visibility in search.",
      price: "$15",
      href: "/sign-up?plan=pro&role=tutor",
      features: [
        { label: "Unlimited tuition posts", highlight: true },
        { label: "Golden Verified PRO Badge" },
        { label: "Featured listings in search & homepage" },
        { label: "24/7 Priority tutor support" },
      ],
    },
  },
  student: {
    free: {
      name: "Free Student",
      description:
        "A simple way to browse tuition listings and save the options you like.",
      price: "$0",
      href: "/sign-up?plan=free&role=student",
      features: [
        { label: "Up to 5 tuition bookmarks" },
        { label: "Browse verified mentor profiles" },
        { label: "Receive tutor response alerts" },
        { label: "Standard support" },
      ],
    },
    pro: {
      name: "Pro Student",
      description:
        "Keep an unlimited shortlist and access additional matching benefits.",
      price: "$10",
      href: "/sign-up?plan=pro&role=student",
      features: [
        { label: "Unlimited tuition bookmarks", highlight: true },
        { label: "Golden Verified PRO Badge" },
        { label: "Instant tutor response alerts" },
        { label: "24/7 Priority student support" },
      ],
    },
  },
}

type MatrixRow = {
  feature: string
  free: string
  pro: string
  muted?: boolean
}

const MATRIX_ROWS: MatrixRow[] = [
  {
    feature: "Tuition Post Limit (Tutors)",
    free: "2 Tuitions",
    pro: "Unlimited",
  },
  {
    feature: "Bookmark Limit (Students)",
    free: "5 Bookmarks",
    pro: "Unlimited",
  },
  {
    feature: "Pro profile badge",
    free: "No",
    pro: "Included",
    muted: true,
  },
  {
    feature: "Search Ranking Priority",
    free: "Standard",
    pro: "High Priority",
  },
  {
    feature: "Application Response Visibility",
    free: "Standard",
    pro: "Instant Alert",
  },
  {
    feature: "Customer Support",
    free: "Standard Email",
    pro: "24/7 Priority Support",
  },
]

const AUDIENCE_TABS: {
  id: Audience
  label: string
  Icon: LucideIcon
}[] = [
  { id: "tutor", label: "For Tutors", Icon: GraduationCap },
  { id: "student", label: "For Students", Icon: Users },
]

function CardBadge({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  )
}

function FeatureList({ features }: { features: PlanFeature[] }) {
  return (
    <ul className="mt-7 flex flex-col gap-3.5">
      {features.map((feature) => (
        <li
          key={feature.label}
          className={cn(
            "flex items-start gap-3 text-sm sm:text-[0.95rem]",
            feature.highlight
              ? "font-semibold text-foreground"
              : "text-muted-foreground"
          )}
        >
          <span
            aria-hidden
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-primary"
          >
            <Check className="size-3.5" strokeWidth={3} />
          </span>
          {feature.label}
        </li>
      ))}
    </ul>
  )
}

function Price({ value, accent }: { value: string; accent?: boolean }) {
  return (
    <div className="mt-6 flex items-baseline gap-1.5">
      <span
        className={cn(
          "text-5xl font-extrabold tracking-tight",
          accent ? BRAND_TEXT_GRADIENT : "text-foreground"
        )}
      >
        {value}
      </span>
      <span className="text-sm font-medium text-muted-foreground">/month</span>
    </div>
  )
}

function FreeCard({ plan }: { plan: Plan }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-6 shadow-[0_30px_60px_-40px_rgba(15,23,42,0.35)] transition-shadow duration-300 hover:shadow-[0_30px_70px_-35px_rgba(15,23,42,0.4)] sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          {plan.name}
        </h2>
        <CardBadge className="border-transparent bg-muted text-muted-foreground">
          Free Forever
        </CardBadge>
      </header>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
        {plan.description}
      </p>

      <Price value={plan.price} />

      <FeatureList features={plan.features} />

      <footer className="mt-auto pt-8">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={plan.href} />}
          className="h-12 w-full rounded-xl border-border/80 text-sm font-semibold transition-colors hover:border-primary/40 hover:bg-accent"
        >
          Get Started
        </Button>
      </footer>
    </article>
  )
}

function ProCard({
  plan,
  audience,
  user,
  authLoading,
}: {
  plan: Plan
  audience: Audience
  user: ReturnType<typeof useAuth>["user"]
  authLoading: boolean
}) {
  const router = useRouter()
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState("")
  const isCurrentPlan = user?.role === audience && user.plan === "pro"

  async function upgrade() {
    if (!user) {
      router.push(plan.href)
      return
    }

    if (user.role !== audience) {
      setError(
        `This plan is for ${audience}s. Choose your account's plan instead.`
      )
      return
    }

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
    <article
      className={cn(
        "relative flex h-full flex-col rounded-3xl bg-primary p-[2px] shadow-[0_30px_70px_-35px_rgba(120,56,197,0.25)]",
        "transition-shadow duration-300 hover:shadow-[0_34px_80px_-32px_rgba(120,56,197,0.3)]"
      )}
    >
      <span
        className={cn(
          "absolute -top-4 right-5 z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold tracking-wide text-primary-foreground shadow-lg shadow-primary/20 sm:text-xs",
          BRAND_GRADIENT
        )}
      >
        <Sparkles aria-hidden className="size-3.5" />
        RECOMMENDED
      </span>

      <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-3xl)-2px)] bg-card p-6 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-secondary/40 to-transparent"
        />

        <div className="relative flex flex-1 flex-col">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {plan.name}
            </h2>
            <CardBadge className="border-amber-300/60 bg-amber-100 text-amber-700 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-400">
              PRO
            </CardBadge>
          </header>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
            {plan.description}
          </p>

          <Price value={plan.price} accent />

          <FeatureList features={plan.features} />

          <footer className="mt-auto pt-8">
            {error ? (
              <p role="alert" className="mb-3 text-xs leading-5 text-rose-600">
                {error}
              </p>
            ) : null}
            <Button
              type="button"
              onClick={() => void upgrade()}
              disabled={loading || authLoading || isCurrentPlan}
              className={cn(
                "h-12 w-full gap-2 rounded-xl text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:opacity-90 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70",
                BRAND_GRADIENT
              )}
            >
              {authLoading
                ? "Checking Account..."
                : loading
                  ? "Opening Checkout..."
                  : isCurrentPlan
                    ? "Current Plan"
                    : "Upgrade Now"}
              {!authLoading && !loading && !isCurrentPlan ? (
                <ArrowRight aria-hidden className="size-4" />
              ) : null}
            </Button>
          </footer>
        </div>
      </div>
    </article>
  )
}

export function PricingPage({ className }: { className?: string }) {
  const [audience, setAudience] = React.useState<Audience>("tutor")
  const { user, loading } = useAuth()
  const plans = PLANS[audience]

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    current: Audience
  ) {
    const isNext = event.key === "ArrowRight" || event.key === "ArrowDown"
    const isPrevious = event.key === "ArrowLeft" || event.key === "ArrowUp"

    if (!isNext && !isPrevious) return

    event.preventDefault()
    const next: Audience = current === "tutor" ? "student" : "tutor"

    setAudience(next)
    document.getElementById(`pricing-tab-${next}`)?.focus()
  }

  return (
    <main
      className={cn(
        "flex-1 bg-gradient-to-b from-secondary/40 via-background to-background",
        className
      )}
    >
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[420px] w-[680px] max-w-full -translate-x-1/2 rounded-full bg-gradient-to-br from-primary/10 via-secondary/70 to-accent/50 blur-3xl" />
          <div className="absolute top-1/3 -right-24 size-[360px] rounded-full bg-gradient-to-tr from-secondary/70 to-primary/10 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-20 lg:px-8 lg:pt-24">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <span className="inline-flex items-center rounded-full border border-primary/20 bg-accent px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase sm:text-xs">
              Plans for students and tutors
            </span>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Pricing that stays clear
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Start with the features you need, then upgrade when your tuition
              search or teaching workload calls for more.
            </p>
          </div>

          <div className="mt-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Choose your pricing audience"
              className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/80 p-1.5 shadow-sm backdrop-blur"
            >
              {AUDIENCE_TABS.map(({ id, label, Icon }) => {
                const active = audience === id

                return (
                  <button
                    key={id}
                    id={`pricing-tab-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="pricing-plans-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setAudience(id)}
                    onKeyDown={(event) => handleTabKeyDown(event, id)}
                    className={cn(
                      "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:px-5",
                      active
                        ? cn(
                            "text-primary-foreground shadow-md shadow-primary/20",
                            BRAND_GRADIENT
                          )
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <Icon aria-hidden className="size-4" />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          <div
            key={audience}
            id="pricing-plans-panel"
            role="tabpanel"
            aria-labelledby={`pricing-tab-${audience}`}
            className="mt-12 grid animate-in gap-8 pt-2 duration-300 fade-in-0 slide-in-from-bottom-2 md:grid-cols-2 lg:gap-10"
          >
            <FreeCard plan={plans.free} />
            <ProCard
              plan={plans.pro}
              audience={audience}
              user={user}
              authLoading={loading}
            />
          </div>
        </div>
      </section>

      <section className="relative border-t border-border/70 bg-gradient-to-b from-secondary/40 via-background to-accent/30 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Compare plan features
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              See what is included before choosing a Free or Pro account.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_30px_60px_-45px_rgba(15,23,42,0.45)]">
            <ul className="divide-y divide-border/60 md:hidden">
              {MATRIX_ROWS.map((row) => (
                <li key={row.feature} className="px-5 py-4 sm:px-6">
                  <p className="text-sm font-semibold text-foreground">
                    {row.feature}
                  </p>
                  <dl className="mt-2.5 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                        Free Tier
                      </dt>
                      <dd
                        className={cn(
                          "mt-1 text-sm",
                          row.muted
                            ? "text-muted-foreground/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {row.free}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-accent/60 px-3 py-1.5">
                      <dt className="text-[10px] font-semibold tracking-wider text-primary uppercase">
                        PRO Tier
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-primary">
                        {row.pro}
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>

            <div className="hidden md:block">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">
                  Comparison of Free and PRO tier features
                </caption>
                <thead>
                  <tr className="border-b border-border/70 bg-muted/40">
                    <th
                      scope="col"
                      className="w-[46%] px-6 py-4 text-sm font-semibold text-foreground"
                    >
                      Feature
                    </th>
                    <th
                      scope="col"
                      className="w-[27%] px-6 py-4 text-center text-sm font-semibold text-foreground"
                    >
                      Free Tier
                    </th>
                    <th
                      scope="col"
                      className="w-[27%] bg-accent px-6 py-4 text-center text-sm font-semibold text-accent-foreground"
                    >
                      PRO Tier
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MATRIX_ROWS.map((row) => (
                    <tr
                      key={row.feature}
                      className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/30"
                    >
                      <th
                        scope="row"
                        className="px-6 py-4 text-left text-sm font-medium text-foreground"
                      >
                        {row.feature}
                      </th>
                      <td
                        className={cn(
                          "px-6 py-4 text-center text-sm",
                          row.muted
                            ? "text-muted-foreground/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {row.free}
                      </td>
                      <td className="bg-accent/50 px-6 py-4 text-center text-sm font-semibold text-primary">
                        {row.pro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
