export default function LegacyStudentApplicationsLoading() {
  return (
    <div
      aria-label="Loading student applications"
      className="w-full animate-pulse"
    >
      <div className="h-9 w-64 rounded-lg bg-muted" />
      <div className="mt-6 h-80 rounded-[22px] border border-border bg-card" />
    </div>
  )
}
