export default function Loading() {
  return (
    <main
      aria-label="Loading page"
      className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="animate-pulse space-y-6">
        <div className="h-9 w-56 rounded-lg bg-muted" />
        <div className="h-5 w-80 max-w-full rounded bg-accent" />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-56 rounded-2xl border border-border bg-card shadow-sm"
            />
          ))}
        </div>
      </div>
    </main>
  )
}
