import type { Metadata } from "next"
import {
  AboutCta,
  AboutHero,
  Faq,
  Mission,
  Principles,
  Workflow,
} from "@/components/about"

export const metadata: Metadata = {
  title: "About | MentorLagbe",
  description:
    "Learn how MentorLagbe helps students and tutors find tuition opportunities through clear listings and a simple application process.",
}

export default function Page() {
  return (
    <>
      <AboutHero />
      <Mission />
      <Principles />
      <Workflow />
      <Faq />
      <AboutCta />
    </>
  )
}
