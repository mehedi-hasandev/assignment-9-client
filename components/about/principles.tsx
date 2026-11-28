import { BadgeCheck, Sparkles, Target, type LucideIcon } from "lucide-react"
import { SectionBadge } from "@/components/about/section-badge"
import { cn } from "@/lib/utils"

type PrinciplesProps = {
  className?: string
}

type Principle = {
  title: string
  description: string
  Icon: LucideIcon
}

const PRINCIPLES: Principle[] = [
  {
    title: "Academic Integrity",
    description:
      "We vet educators rigorously so parents and students can learn with absolute trust and transparency.",
    Icon: BadgeCheck,
  },
  {
    title: "Equal Opportunity",
    description:
      "Bridging the geographical divide by enabling top mentors from capital universities to teach students in any district online.",
    Icon: Target,
  },
  {
    title: "Empowering Mentors",
    description:
      "Enabling university scholars and professional educators to share their knowledge, earn fair honorariums, and build teaching careers.",
    Icon: Sparkles,
  },
]

export function Principles({ className }: PrinciplesProps) {
  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-background via-slate-50/60 to-background py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>What We Stand For</SectionBadge>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Our Guiding Principles
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Every feature and policy on MentorLagbe is designed with student
            safety, educational excellence, and educator respect at the center.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {PRINCIPLES.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="group flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500/30 hover:shadow-[0_24px_50px_-32px_rgba(13,148,136,0.45)] sm:p-7"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/10 via-teal-500/10 to-emerald-500/15 text-teal-600 ring-1 ring-teal-500/15 transition-transform duration-300 group-hover:scale-105 dark:from-blue-400/15 dark:via-teal-400/10 dark:to-emerald-400/15 dark:text-teal-400">
                <Icon aria-hidden className="size-5" />
              </span>

              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                {title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
