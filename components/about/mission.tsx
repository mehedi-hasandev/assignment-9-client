import { SectionBadge } from "@/components/about/section-badge"
import { cn } from "@/lib/utils"

type MissionProps = {
  className?: string
}

const STATS = [
  { value: "2,500+", label: "Verified Tutors" },
  { value: "15,000+", label: "Students Enrolled" },
  { value: "64", label: "Districts Covered" },
  { value: "98%", label: "Positive Reviews" },
]

export function Mission({ className }: MissionProps) {
  return (
    <section
      className={cn(
        "relative border-b border-border/60 bg-gradient-to-b from-background via-blue-50/30 to-background py-14 sm:py-16",
        className
      )}
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-border/70 bg-card p-6 shadow-[0_30px_70px_-50px_rgba(15,23,42,0.45)] sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:p-12">
          <div>
            <SectionBadge>Our Educational Mission</SectionBadge>

            <h2 className="mt-5 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Personalized Mentorship That Transforms Academic Potential
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              In traditional classrooms, students often struggle to get
              individual feedback tailored to their pace. Meanwhile, passionate
              educators from premier institutions (BUET, Dhaka University,
              Medical Colleges) seek avenues to share their deep conceptual
              knowledge.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              MentorLagbe closes that gap. We provide a transparent platform
              where credentials are verified, schedules are organized, and
              learning milestones are achieved together.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:gap-4">
            {STATS.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-2xl border border-border/60 bg-gradient-to-br from-blue-500/[0.06] via-teal-500/[0.05] to-emerald-500/[0.08] p-4 text-center sm:p-6"
              >
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block text-2xl font-bold tracking-tight text-teal-700 sm:text-3xl dark:text-teal-400">
                    {value}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground sm:text-sm">
                    {label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
