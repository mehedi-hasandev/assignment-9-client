import { Award, Search, UserPlus, Zap, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type HowItWorksProps = {
  className?: string
}

type Step = {
  number: string
  title: string
  description: string
  Icon: LucideIcon
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Choose a student or tutor account and add the details that help you get started.",
    Icon: UserPlus,
  },
  {
    number: "02",
    title: "Browse & Discover",
    description:
      "Narrow the listings by subject, class level, location, and online or in-person learning.",
    Icon: Search,
  },
  {
    number: "03",
    title: "Apply & Connect",
    description:
      "Students share a preferred schedule and learning note; tutors review each application.",
    Icon: Zap,
  },
  {
    number: "04",
    title: "Start Learning",
    description:
      "Agree on a schedule with your tutor and build a steady routine around your goals.",
    Icon: Award,
  },
]

export function HowItWorks({ className }: HowItWorksProps) {
  return (
    <section
      id="how-it-works"
      className={cn(
        "relative scroll-mt-20 overflow-hidden border-t border-border/60 bg-secondary/25",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/4 size-[420px] rounded-full bg-gradient-to-br from-primary/10 via-accent/60 to-secondary/50 blur-3xl" />
        <div className="absolute -right-24 bottom-0 size-[320px] rounded-full bg-gradient-to-tr from-secondary/70 to-primary/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-lg border border-primary/20 bg-accent px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase sm:text-xs">
            A clear path forward
          </span>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            From first search to first lesson
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Find a suitable tuition, send a thoughtful application, and work
            with your tutor to plan the first session.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 md:grid-cols-2 xl:mt-14 xl:grid-cols-4 xl:gap-6">
          {STEPS.map(({ number, title, description, Icon }, index) => (
            <li
              key={number}
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-border/70 bg-card p-6 shadow-[0_18px_45px_-32px_rgba(32,26,53,0.2)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_55px_-30px_rgba(120,56,197,0.2)]",
                index % 2 === 1 && "xl:translate-y-5"
              )}
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                  Step {number}
                </span>

                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/15">
                  <Icon aria-hidden className="size-5" />
                </span>
              </div>

              <h3 className="mt-6 text-lg font-bold tracking-tight text-foreground">
                {title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
