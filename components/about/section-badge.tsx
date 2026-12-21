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
        "inline-flex items-center rounded-full border border-primary/20 bg-accent px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase sm:text-xs",
        className
      )}
    >
      {children}
    </span>
  )
}
