export default function DashboardLoading() {
  return (
    <main
      aria-label="Loading dashboard"
      className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="animate-pulse space-y-6">
        <div className="h-9 w-52 rounded-lg bg-muted" />
        <div className="h-5 w-72 max-w-full rounded bg-accent" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-32 rounded-2xl border border-border bg-card shadow-sm"
            />
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-border bg-card shadow-sm" />
      </div>
    </main>
  )
}
