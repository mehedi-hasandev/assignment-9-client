import {
  ArrowUpRight,
  Atom,
  Calculator,
  Code2,
  FlaskConical,
  GraduationCap,
  Languages,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

type TopCategoriesProps = {
  className?: string
}

type Category = {
  name: string
  description: string
  href: string
  Icon: LucideIcon
}

const CATEGORIES: Category[] = [
  {
    name: "Mathematics",
    description: "HSC, SSC & admission prep",
    href: "/tuitions?subject=mathematics",
    Icon: Calculator,
  },
  {
    name: "Physics",
    description: "Concepts & problem solving",
    href: "/tuitions?subject=physics",
    Icon: Atom,
  },
  {
    name: "English & IELTS",
    description: "Academic, spoken & test prep",
    href: "/tuitions?subject=english-ielts",
    Icon: Languages,
  },
  {
    name: "Programming",
    description: "Python, web development & DSA",
    href: "/tuitions?subject=programming",
    Icon: Code2,
  },
  {
    name: "Chemistry",
    description: "HSC, SSC & university foundation",
    href: "/tuitions?subject=chemistry",
    Icon: FlaskConical,
  },
  {
    name: "Admission Prep",
    description: "Varsity, medical & engineering",
    href: "/tuitions?subject=admission-prep",
    Icon: GraduationCap,
  },
]

export function TopCategories({ className }: TopCategoriesProps) {
  return (
    <section
      id="top-categories"
      className={cn(
        "relative scroll-mt-20 overflow-hidden border-t border-border/60 bg-background",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-1/4 size-[420px] rounded-full bg-gradient-to-br from-primary/10 via-accent/50 to-secondary/50 blur-3xl" />
        <div className="absolute bottom-0 -left-24 size-[320px] rounded-full bg-gradient-to-tr from-secondary/60 to-primary/10 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl border-l-2 border-primary/30 pl-5">
          <span className="inline-flex items-center rounded-lg border border-primary/20 bg-accent px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase sm:text-xs">
            Browse by subject
          </span>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Start with the subject
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Jump straight to a subject area, then refine your search by class,
            location, and learning mode.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {CATEGORIES.map(({ name, description, href, Icon }) => (
            <Link
              key={name}
              href={href}
              className="group relative flex h-full min-h-28 items-center justify-between gap-4 overflow-hidden rounded-[22px] border border-border/70 bg-card p-5 shadow-[0_18px_45px_-35px_rgba(32,26,53,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_24px_50px_-32px_rgba(120,56,197,0.2)]"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/15 transition-transform duration-300 group-hover:scale-105">
                <Icon aria-hidden className="size-6" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold tracking-tight text-foreground">
                  {name}
                </span>
                <span className="mt-0.5 line-clamp-1 block text-sm leading-snug text-muted-foreground">
                  {description}
                </span>
              </span>

              <ArrowUpRight
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
