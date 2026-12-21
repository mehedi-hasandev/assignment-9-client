import { Hero } from "@/components/home/hero"
import { FeaturedTuitions } from "@/components/home/featured-tuitions"
import { HowItWorks } from "@/components/home/how-it-works"
import { Pricing } from "@/components/home/pricing"
import { StudentFeedback } from "@/components/home/student-feedback"
import { TopCategories } from "@/components/home/top-categories"

export default function Page() {
  return (
    <>
      <Hero />
      <FeaturedTuitions />
      <Pricing />
      <HowItWorks />
      <TopCategories />
      <StudentFeedback />
    </>
  )
}
