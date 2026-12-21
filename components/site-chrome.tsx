"use client"

import { usePathname } from "next/navigation"
import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"

export function SiteChrome({ placement }: { placement: "header" | "footer" }) {
  const pathname = usePathname()
  if (pathname.startsWith("/dashboard")) return null

  return placement === "header" ? <Navbar /> : <Footer />
}
