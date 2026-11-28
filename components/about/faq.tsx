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
      "All tutors who submit tuition postings undergo an administrative verification process where credentials, university affiliations, and subject backgrounds are reviewed before tutors are approved for public visibility.",
  },
  {
    question: "Is MentorLagbe free to use?",
    answer:
      "Creating an account, browsing tuitions, and applying as a student is completely free. Tutors can post their first tuitions for free and upgrade to PRO for unlimited reach.",
  },
  {
    question: "Can I choose between online and in-person tuitions?",
    answer:
      "Yes. Every tuition post displays the available mode, and you can filter results by online, in-person, or hybrid depending on your preference and location.",
  },
  {
    question: "How do student reviews work?",
    answer:
      "After a tuition batch is completed, students can leave a rating and written review. Reviews are published on the tutor's profile to help other families make informed decisions.",
  },
  {
    question: "How does the Pro subscription billing work?",
    answer:
      "PRO is billed monthly and can be cancelled anytime. Your benefits remain active until the end of the current billing cycle, with no hidden charges.",
  },
]

export function Faq({ className }: FaqProps) {
  return (
    <section
      className={cn(
        "relative bg-gradient-to-b from-background via-slate-50/60 to-background py-16 sm:py-20",
        className
      )}
    >
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <SectionBadge>Got Questions?</SectionBadge>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Frequently Asked Questions
          </h2>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Find answers to common questions about finding tutors, posting
            tuitions, and managing subscriptions.
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-3">
          {FAQ_ITEMS.map(({ question, answer }, index) => (
            <details
              key={question}
              open={index === 0}
              className="group rounded-xl border border-border/70 bg-card px-5 py-4 shadow-[0_18px_45px_-42px_rgba(15,23,42,0.4)] transition-colors open:border-teal-500/30 sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-foreground outline-none [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180 group-open:text-teal-600 dark:group-open:text-teal-400"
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
