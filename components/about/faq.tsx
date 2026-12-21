import { ChevronDown } from "lucide-react"
import { SectionBadge } from "@/components/about/section-badge"
import { cn } from "@/lib/utils"

type FaqProps = {
  className?: string
}

type FaqItem = {
  question: string
  answer: string
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How does MentorLagbe verify tutors?",
    answer:
      "Tuition posts are reviewed by an administrator before approved listings appear in the public marketplace.",
  },
  {
    question: "Is MentorLagbe free to use?",
    answer:
      "Students can browse and apply for free. Free tutors can create up to two tuition posts, while Pro tutors can post without that limit.",
  },
  {
    question: "Can I choose between online and in-person tuitions?",
    answer:
      "Yes. Use the mode filter to find online or in-person tuition opportunities that suit your location and routine.",
  },
  {
    question: "How do student reviews work?",
    answer:
      "Student reviews are not currently available on tutor profiles. For now, compare the details in each tuition post and contact the tutor through the application process.",
  },
  {
    question: "How does the Pro subscription billing work?",
    answer:
      "Pro is a monthly subscription: $15 for tutors and $10 for students. Review the plan details before starting checkout.",
  },
]

export function Faq({ className }: FaqProps) {
  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-background via-secondary/35 to-background py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>Got Questions?</SectionBadge>

          <h2 className="mt-5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Questions, answered
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            A quick guide to browsing tuition listings, applying, and managing
            your account.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-3">
          {FAQ_ITEMS.map(({ question, answer }, index) => (
            <details
              key={question}
              open={index === 0}
              className="group rounded-xl border border-border/70 bg-card px-5 py-4 shadow-[0_18px_45px_-42px_rgba(32,26,53,0.2)] transition-colors open:border-primary/30 sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground outline-none [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180 group-open:text-primary"
                />
              </summary>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
