"use client"

import { ArrowRight, Search } from "lucide-react"
import { useRouter } from "next/navigation"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type HeroSearchProps = {
  className?: string
}

const SEARCH_PLACEHOLDER = "Try Mathematics, HSC, or an area..."

export function HeroSearch({ className }: HeroSearchProps) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = query.trim()
    router.push(
      trimmed ? `/tuitions?q=${encodeURIComponent(trimmed)}` : "/tuitions"
    )
  }

  return (
    <form
      role="search"
      aria-label="Search tuitions"
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-[0_20px_50px_-30px_rgba(32,26,53,0.25)] sm:flex-row sm:items-center sm:gap-2",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 px-2 sm:px-3">
        <Search className="size-5 shrink-0 text-primary" aria-hidden />
        <label htmlFor="hero-search-input" className="sr-only">
          Search tuitions
        </label>
        <input
          id="hero-search-input"
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={SEARCH_PLACEHOLDER}
          className="h-11 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-12 w-full gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 sm:w-auto"
      >
        Find a Tuition
        <ArrowRight aria-hidden />
      </Button>
    </form>
  )
}
