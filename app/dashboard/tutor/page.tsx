import TutorSectionContent from "@/components/dashboard/tutor-section-content"
import { getDashboardUser } from "@/lib/dashboard-access"
import { getTutorOverview } from "@/lib/tutor-data"

export const dynamic = "force-dynamic"

export default async function TutorDashboardPage() {
  const [user, overview] = await Promise.all([
    getDashboardUser(),
    getTutorOverview(),
  ])

  return (
    <TutorSectionContent
      section="overview"
      initialTuitions={overview.tuitions}
      initialApplicants={overview.applicants}
      initialError={overview.error}
      userName={user?.name ?? "Tutor"}
      plan={user?.plan ?? "free"}
    />
  )
}
