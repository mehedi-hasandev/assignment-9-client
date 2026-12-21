import { notFound } from "next/navigation"
import TuitionDetails from "@/components/tuitions/tuition-details"
import { getTuitionDetailsByIds } from "@/lib/tuition-data"

export const dynamic = "force-dynamic"

export default async function TuitionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const tuition = (await getTuitionDetailsByIds([id])).get(id)

  if (!tuition) notFound()

  return <TuitionDetails tuition={tuition} />
}
