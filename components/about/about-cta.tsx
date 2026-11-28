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
        <div className="relative overflow-hidden rounded-3xl border border-teal-500/20 bg-gradient-to-br from-blue-500/[0.08] via-teal-500/[0.08] to-emerald-500/[0.12] px-6 py-12 text-center sm:px-10 sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -top-24 left-1/4 size-72 rounded-full bg-gradient-to-br from-blue-500/15 to-teal-500/10 blur-3xl" />
            <div className="absolute -right-16 -bottom-24 size-72 rounded-full bg-gradient-to-tr from-emerald-500/15 to-blue-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Join MentorLagbe Today
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Whether you want to accelerate your academic results or share your
              expertise with learners nationwide, your journey starts here.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                nativeButton={false}
                render={<Link href="/sign-up" />}
                className="h-11 w-full rounded-xl bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 px-6 text-sm font-semibold text-white shadow-lg shadow-teal-600/25 transition-opacity hover:opacity-95 sm:w-auto"
              >
                Get Started Free
                <ArrowRight aria-hidden className="size-4" />
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/tuitions" />}
                className="h-11 w-full rounded-xl border-teal-500/30 bg-background/70 px-6 text-sm font-semibold transition-colors hover:border-teal-500/50 hover:bg-teal-500/5 sm:w-auto dark:hover:bg-teal-400/10"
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
