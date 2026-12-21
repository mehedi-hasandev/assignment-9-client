export default function ProfileLoading() {
  return (
    <main
      aria-label="Loading profile"
      className="mx-auto w-full max-w-3xl animate-pulse"
    >
      <div className="h-10 w-52 rounded-lg bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full rounded bg-accent" />
      <div className="mt-6 h-[620px] rounded-[24px] border border-border bg-card" />
    </main>
  )
}
