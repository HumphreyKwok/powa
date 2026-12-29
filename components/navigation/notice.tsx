"use client"

import { usePathname } from "next/navigation"
import { HandWritten } from "@/settings/documents"

/**
 * Says how the texts were written, until they have been reviewed. It scrolls
 * away with the page. To take it off the site, remove it from the layout.
 */
export function Notice() {
  const path = usePathname()
  if (HandWritten.some((page) => path === `/docs${page}`)) return null

  return (
    <p
      data-notice
      className="flex min-h-6 w-full items-center justify-center bg-primary px-2 py-1 text-center text-xs text-primary-foreground"
    >
      This course is partly written with AI, and still under review.
    </p>
  )
}
