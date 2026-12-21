import { ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type AboutCtaProps = {
  className?: string
}

export function AboutCta({ className }: AboutCtaProps) {
  return (
    <section className={cn("relative pb-16 sm:pb-20", className)}>
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[0.05] via-secondary/60 to-accent/60 px-6 py-12 text-center sm:px-10 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-1/4 size-72 rounded-full bg-gradient-to-br from-primary/10 to-secondary/70 blur-3xl" />
            <div className="absolute -right-16 -bottom-24 size-72 rounded-full bg-gradient-to-tr from-accent/70 to-primary/10 blur-3xl" />
          </div>

          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Ready to find your next tuition?
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Students can start browsing, while tutors can create an account
              and share the subjects and schedules they offer.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                nativeButton={false}
                render={<Link href="/sign-up" />}
                className="h-11 w-full rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-opacity hover:opacity-95 sm:w-auto"
              >
                Create an account
                <ArrowRight aria-hidden className="size-4" />
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/tuitions" />}
                className="h-11 w-full rounded-xl border-primary/30 bg-background/70 px-6 text-sm font-semibold transition-colors hover:border-primary/50 hover:bg-accent sm:w-auto"
              >
                Browse Tuitions
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
