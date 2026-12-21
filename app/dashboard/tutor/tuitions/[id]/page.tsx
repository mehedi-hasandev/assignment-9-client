import { notFound } from "next/navigation"
import TutorTuitionDetails from "@/components/dashboard/tutor-tuition-details"
import { getDashboardUser } from "@/lib/dashboard-access"
import { getTutorTuitions } from "@/lib/tutor-data"

export const dynamic = "force-dynamic"

export default async function TutorTuitionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await getDashboardUser()
  const { rows, error } = await getTutorTuitions()
  const tuition = rows.find((row) => String(row.id) === id) ?? null

  if (!tuition && !error) notFound()

  return (
    <TutorTuitionDetails
      tuition={tuition}
      mentorEmail={user?.email ?? ""}
      loadError={error}
    />
  )
}
