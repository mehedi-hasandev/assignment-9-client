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
        "relative border-b border-border/60 bg-gradient-to-b from-background via-secondary/30 to-background py-14 sm:py-16",
        className
      )}
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 rounded-3xl border border-border/70 bg-card p-6 shadow-[0_30px_70px_-50px_rgba(15,23,42,0.45)] sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:p-12">
          <div>
            <SectionBadge>Our Educational Mission</SectionBadge>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Make the search for the right tuition feel simpler
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Students need different kinds of support at different points in
              their studies. Tutors, in turn, need a clear way to describe the
              subjects, levels, schedules, and formats they can teach.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              MentorLagbe puts those details in one place. Students can compare
              active tuition posts and apply with their schedule and learning
              goals; tutors can review requests and manage their listings.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:gap-4">
            {STATS.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-2xl border border-border/60 bg-gradient-to-br from-primary/[0.04] via-secondary/50 to-accent/50 p-4 text-center sm:p-6"
              >
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block text-2xl font-bold tracking-tight text-primary sm:text-3xl">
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
