export default function PricingLoading() {
  return (
    <main
      aria-label="Loading pricing"
      className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-16 sm:px-6"
    >
      <div className="animate-pulse">
        <div className="mx-auto h-9 w-64 rounded-lg bg-muted" />
        <div className="mx-auto mt-4 h-5 w-96 max-w-full rounded bg-accent" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="h-[420px] rounded-[24px] border border-border bg-card"
            />
          ))}
        </div>
      </div>
    </main>
  )
}
