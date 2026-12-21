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
      "Tuition posts go through admin review so students can browse approved opportunities.",
    Icon: BadgeCheck,
  },
  {
    title: "Equal Opportunity",
    description:
      "Online and in-person options help students search for support that fits their location.",
    Icon: Target,
  },
  {
    title: "Empowering Mentors",
    description:
      "Tutors can describe their experience, publish tuition details, and manage student applications.",
    Icon: Sparkles,
  },
]

export function Principles({ className }: PrinciplesProps) {
  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-background via-secondary/35 to-background py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>What We Stand For</SectionBadge>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            What guides the platform
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Useful details, clear moderation, and a focused path from tuition
            search to application shape the experience.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {PRINCIPLES.map(({ title, description, Icon }) => (
            <article
              key={title}
              className="group flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_18px_45px_-35px_rgba(32,26,53,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_24px_50px_-32px_rgba(120,56,197,0.2)] sm:p-7"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/15 transition-transform duration-300 group-hover:scale-105">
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
