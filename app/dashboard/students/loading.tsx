export default function StudentDashboardLoading() {
  return (
    <div
      aria-label="Loading student dashboard"
      className="w-full animate-pulse"
    >
      <div className="h-10 w-72 max-w-full rounded-lg bg-muted" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-40 rounded-[22px] border border-border bg-card"
          />
        ))}
      </div>
      <div className="mt-6 h-80 rounded-[22px] border border-border bg-card" />
    </div>
  )
}
