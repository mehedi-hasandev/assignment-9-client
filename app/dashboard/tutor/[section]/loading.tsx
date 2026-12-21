export default function TutorSectionLoading() {
  return (
    <div aria-label="Loading tutor section" className="w-full animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-muted" />
      <div className="mt-6 h-32 rounded-[22px] border border-border bg-card" />
      <div className="mt-5 h-80 rounded-[22px] border border-border bg-card" />
    </div>
  )
}
