import TuitionBrowser from "@/components/tuitions/tuition-browser"

type TuitionsPageProps = {
  searchParams: Promise<{ q?: string; subject?: string }>
}

export default async function TuitionsPage({
  searchParams,
}: TuitionsPageProps) {
  const { q = "", subject = "" } = await searchParams

  return <TuitionBrowser initialQuery={q} initialSubject={subject} />
}
