export default function AdminSectionLoading() {
  return (
    <div aria-label="Loading admin section" className="w-full animate-pulse">
      <div className="h-10 w-64 rounded-lg bg-muted" />
      <div className="mt-6 h-28 rounded-[22px] border border-border bg-card" />
      <div className="mt-5 h-96 rounded-[22px] border border-border bg-card" />
    </div>
  )
}
