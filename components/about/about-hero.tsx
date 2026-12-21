import { cn } from "@/lib/utils"
import { SectionBadge } from "@/components/about/section-badge"

type AboutHeroProps = {
  className?: string
}

export function AboutHero({ className }: AboutHeroProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-background via-secondary/40 to-background",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 size-[620px] -translate-x-1/2 rounded-full bg-gradient-to-br from-primary/10 via-secondary/70 to-accent/50 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-20 sm:pb-16 lg:px-8 lg:pt-24">
        <SectionBadge>About MentorLagbe</SectionBadge>

        <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          A more considered way to find your{" "}
          <span className="text-primary">next tutor</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          MentorLagbe brings students and tutors together through clear tuition
          listings, useful filters, and a straightforward application process.
        </p>
      </div>
    </section>
  )
}
