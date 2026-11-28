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
      "Sign up in under 60 seconds as a Student seeking academic guidance or as an academic Tutor eager to post tuition batches.",
    Icon: UserPlus,
  },
  {
    number: "02",
    title: "Browse & Discover",
    description:
      "Filter verified postings across Bangladesh by syllabus (SSC, HSC, Cambridge, Edexcel, University), subject, and location.",
    Icon: Search,
  },
  {
    number: "03",
    title: "Apply & Schedule",
    description:
      "Students submit applications specifying preferred timings and syllabus notes. Tutors accept or respond directly.",
    Icon: ClipboardCheck,
  },
  {
    number: "04",
    title: "Learn & Review",
    description:
      "Commence personalized online or in-person sessions. After completing tuition batches, students rate and review their tutors.",
    Icon: GraduationCap,
  },
]

export function Workflow({ className }: WorkflowProps) {
  return (
    <section
      className={cn(
        "relative border-y border-border/60 bg-gradient-to-b from-blue-50/40 via-background to-teal-50/40 py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>Workflow</SectionBadge>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How MentorLagbe Works
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A clear, structured path from your initial search to your first
            completed tuition batch.
          </p>
        </div>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-14 xl:grid-cols-4 xl:gap-5">
          {STEPS.map(({ number, title, description, Icon }) => (
            <li
              key={number}
              className="group relative flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-[0_18px_45px_-38px_rgba(15,23,42,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500/30 hover:shadow-[0_24px_50px_-32px_rgba(13,148,136,0.4)]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/10 via-teal-500/10 to-emerald-500/15 text-xs font-bold text-teal-700 ring-1 ring-teal-500/15 dark:text-teal-400">
                  {number}
                </span>

                <Icon
                  aria-hidden
                  className="size-5 text-teal-600/80 transition-colors duration-300 group-hover:text-teal-600 dark:text-teal-400/80 dark:group-hover:text-teal-400"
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
