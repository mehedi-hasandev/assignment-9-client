import type { Metadata } from "next"
import { PricingPage } from "@/components/pricing-page"

export const metadata: Metadata = {
  title: "Pricing | MentorLagbe",
  description:
    "Compare MentorLagbe Free and Pro plans for students and tutors, including tuition post and saved-listing limits.",
}

export default function Page() {
  return <PricingPage />
}
