import { notFound } from "next/navigation"
import TutorSectionContent from "@/components/dashboard/tutor-section-content"
import { getDashboardUser } from "@/lib/dashboard-access"
import { getTutorApplicants, getTutorTuitions } from "@/lib/tutor-data"

type TutorSection = "post-tuition" | "my-tuitions" | "applicants"

const TITLES: Record<TutorSection, string> = {
  "post-tuition": "Post Tuition",
  "my-tuitions": "My Tuitions",
  applicants: "Applicants",
}

function isTutorSection(section: string): section is TutorSection {
  return Object.hasOwn(TITLES, section)
}

export const dynamic = "force-dynamic"

export default async function TutorSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params

  if (!isTutorSection(section)) notFound()

  if (section === "my-tuitions") {
    const { rows, error } = await getTutorTuitions()
    return (
      <TutorSectionContent
        section={section}
        initialTuitions={rows}
        initialError={error}
      />
    )
  }

  if (section === "applicants") {
    const { rows, error } = await getTutorApplicants()
    return (
      <TutorSectionContent
        section={section}
        initialApplicants={rows}
        initialError={error}
      />
    )
  }

  const [user, tuitions] = await Promise.all([
    getDashboardUser(),
    getTutorTuitions(),
  ])
  return (
    <TutorSectionContent
      section={section}
      plan={user?.plan ?? "free"}
      initialPostCount={tuitions.error ? null : tuitions.rows.length}
    />
  )
}
