import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export function SectionBadge({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-teal-500/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-blue-700 uppercase sm:text-xs dark:border-blue-400/25 dark:from-blue-400/10 dark:to-emerald-400/10 dark:text-blue-300",
        className
      )}
    >
      {children}
    </span>
  )
}
