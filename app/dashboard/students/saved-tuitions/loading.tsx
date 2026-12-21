export default function SavedTuitionsLoading() {
  return (
    <div aria-label="Loading saved tuitions" className="w-full animate-pulse">
      <div className="h-9 w-64 rounded-lg bg-muted" />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-64 rounded-[22px] border border-border bg-card"
          />
        ))}
      </div>
    </div>
  )
}
