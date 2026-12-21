import TutorTuitionDetails from "@/components/dashboard/tutor-tuition-details"
import type { TuitionDetails as TuitionDetailsRecord } from "@/lib/tuition-data"

export default function TuitionDetails({
  tuition,
}: {
  tuition: TuitionDetailsRecord
}) {
  return (
    <TutorTuitionDetails
      tuition={tuition}
      mentorEmail=""
      backHref="/dashboard/students/my-applications"
      studentView
    />
  )
}
