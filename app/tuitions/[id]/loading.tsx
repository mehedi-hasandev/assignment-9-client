export default function TuitionDetailsLoading() {
  return (
    <main
      aria-label="Loading tuition details"
      className="mx-auto min-h-[65vh] w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="animate-pulse">
        <div className="h-5 w-28 rounded bg-accent" />
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="h-[430px] rounded-[24px] border border-border bg-card" />
          <div className="h-[430px] rounded-[24px] border border-border bg-card" />
        </div>
      </div>
    </main>
  )
}
