import {
  ClipboardCheck,
  GraduationCap,
  Search,
  UserPlus,
  type LucideIcon,
} from "lucide-react"
import { SectionBadge } from "@/components/about/section-badge"
import { cn } from "@/lib/utils"

type WorkflowProps = {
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
      "Create a student account to apply, or a tutor account to publish tuition opportunities.",
    Icon: UserPlus,
  },
  {
    number: "02",
    title: "Browse & Discover",
    description:
      "Narrow approved listings by subject, class level, location, and online or in-person mode.",
    Icon: Search,
  },
  {
    number: "03",
    title: "Apply & Schedule",
    description:
      "Students include their contact details, preferred schedule, and a short note for the tutor.",
    Icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "Learn & Review",
    description:
      "Tutors review applications and follow up with students to agree on a suitable learning plan.",
    Icon: GraduationCap,
  },
]

export function Workflow({ className }: WorkflowProps) {
  return (
    <section
      className={cn(
        "relative border-y border-border/60 bg-gradient-to-b from-secondary/40 via-background to-accent/30 py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>Workflow</SectionBadge>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            A straightforward way to connect
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Each step keeps the information students and tutors need close at
            hand.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 xl:grid-cols-4 xl:gap-5">
          {STEPS.map(({ number, title, description, Icon }) => (
            <li
              key={number}
              className="group relative flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_18px_45px_-38px_rgba(32,26,53,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_24px_50px_-32px_rgba(120,56,197,0.2)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-xs font-bold text-primary ring-1 ring-primary/15">
                  {number}
                </span>

                <Icon
                  aria-hidden
                  className="size-5 text-primary/80 transition-colors duration-300 group-hover:text-primary"
                />
              </div>

              <h3 className="mt-5 text-base font-semibold tracking-tight text-foreground">
                {title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
