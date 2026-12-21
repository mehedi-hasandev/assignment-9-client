import Link from "next/link"

export default function NotFound() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center px-4 py-16">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-xl shadow-primary/10">
        <p className="text-sm font-bold tracking-[0.2em] text-primary">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
          This page isn&apos;t here
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The link may be out of date, or the tuition page may no longer be
          available.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/25 focus-visible:outline-none"
        >
          Back to Home
        </Link>
      </section>
    </main>
  )
}
