import { notFound } from "next/navigation"
import AdminSectionContent from "@/components/dashboard/admin-section-content"

type AdminSection = "users" | "tuitions" | "transactions"

const TITLES: Record<AdminSection, string> = {
  users: "Users",
  tuitions: "Tuitions",
  transactions: "Transactions",
}

function isAdminSection(section: string): section is AdminSection {
  return Object.hasOwn(TITLES, section)
}

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params

  if (!isAdminSection(section)) notFound()

  return <AdminSectionContent section={section} />
}
