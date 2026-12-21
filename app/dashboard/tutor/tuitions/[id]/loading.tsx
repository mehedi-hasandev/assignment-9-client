export default function TutorTuitionLoading() {
  return (
    <div
      aria-label="Loading tuition"
      className="mx-auto w-full max-w-7xl animate-pulse"
    >
      <div className="h-10 w-64 rounded-lg bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="h-[430px] rounded-[24px] border border-border bg-card" />
        <div className="h-[430px] rounded-[24px] border border-border bg-card" />
      </div>
    </div>
  )
}
