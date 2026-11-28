import { cn } from "@/lib/utils"
import { SectionBadge } from "@/components/about/section-badge"

type AboutHeroProps = {
  className?: string
}

export function AboutHero({ className }: AboutHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-background via-blue-50/40 to-background",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 size-[620px] -translate-x-1/2 rounded-full bg-gradient-to-br from-blue-500/15 via-teal-500/10 to-emerald-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-20 sm:pb-16 lg:px-8 lg:pt-24">
        <SectionBadge>About MentorLagbe</SectionBadge>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
          Connecting Bangladesh&apos;s Ambitious Students with{" "}
          <span className="bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-teal-400 dark:to-emerald-400">
            Exceptional Mentors
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Founded with a simple yet ambitious vision: to make quality, verified
          tuition and mentorship accessible to every student across Bangladesh,
          from primary school to university levels.
        </p>
      </div>
    </section>
  )
}
