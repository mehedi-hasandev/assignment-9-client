export default function TuitionLoading() {
  return (
    <main
      aria-label="Loading tuition listings"
      className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="animate-pulse">
        <div className="h-5 w-40 rounded-lg bg-accent" />
        <div className="mt-4 h-10 w-72 max-w-full rounded-lg bg-muted" />
        <div className="mt-3 h-5 w-[520px] max-w-full rounded bg-accent" />
        <div className="mt-8 h-28 rounded-[22px] border border-border bg-card" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-64 rounded-[22px] border border-border bg-card"
            />
          ))}
        </div>
      </div>
    </main>
  )
}
