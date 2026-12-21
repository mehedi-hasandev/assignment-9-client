import { Sparkles } from "lucide-react"
import { HeroSearch } from "@/components/home/hero-search"
import { MentorCard } from "@/components/home/mentor-card"
import { cn } from "@/lib/utils"

type HeroProps = {
  className?: string
}

type HeroStat = {
  value: string
  label: string
}

const HERO_STATS: HeroStat[] = [
  { value: "2,500+", label: "Verified Tutors" },
  { value: "15,000+", label: "Active Students" },
  { value: "98%", label: "Satisfaction" },
]

export function Hero({ className }: HeroProps) {
  return (
    <section className={cn("relative overflow-hidden", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-24 size-[560px] rounded-full bg-gradient-to-br from-primary/15 via-secondary/70 to-accent/50 blur-3xl" />
        <div className="absolute -bottom-56 -left-24 size-[460px] rounded-full bg-gradient-to-tr from-accent/70 to-primary/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-18 lg:grid-cols-[minmax(0,1.18fr)_minmax(360px,.82fr)] lg:items-center lg:gap-10 lg:px-8 lg:py-20">
        <div className="flex min-w-0 flex-col items-start lg:border-l lg:border-primary/20 lg:pl-8">
          <span className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-accent px-3.5 py-2 text-xs font-semibold tracking-wider text-accent-foreground uppercase">
            <Sparkles aria-hidden className="size-3.5" />
            Tuition matching, built around your goals
          </span>

          <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Find the right tutor for{" "}
            <span className="text-primary">what comes next.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Compare tuition opportunities by subject, class, location, and
            learning mode, then connect with a tutor who fits your schedule.
          </p>

          <HeroSearch className="mt-8 max-w-xl" />

          <div className="mt-10 grid w-full max-w-xl grid-cols-3 gap-4 border-t border-border/70 pt-7">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="flex min-w-0 flex-col gap-1">
                <span className="text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
                  {stat.value}
                </span>
                <span className="text-xs leading-snug text-muted-foreground sm:text-sm">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex w-full justify-center lg:justify-end">
          <MentorCard />
        </div>
      </div>
    </section>
  )
}
