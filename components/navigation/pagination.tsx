import Link from "next/link"
import { LuChevronLeft } from "react-icons/lu"

import { getPuzzle } from "@/lib/course"
import { getPreviousNext } from "@/lib/markdown"

/** The next page, with the problem that it starts with. */
export default function Pagination({ pathname }: { pathname: string }) {
  const { prev, next } = getPreviousNext(pathname)
  if (!prev && !next) return null

  const puzzle = next && getPuzzle(next.href)

  return (
    <nav aria-label="Previous and next page" className="mt-16">
      {next && (
        <Link
          href={`/docs${next.href}`}
          className="group block rounded-md border-2 border-input p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-7"
        >
          <span className="block text-base text-muted-foreground">
            {puzzle ? `Next: ${next.title}` : "Next"}
          </span>
          <span className="mt-1.5 block max-w-[34rem] display text-balance text-2xl leading-[1.15] sm:text-3xl transition-colors group-hover:text-primary">
            {puzzle ?? next.title}
          </span>
        </Link>
      )}
      {prev && (
        <Link
          href={`/docs${prev.href}`}
          className="mt-5 inline-flex items-center gap-1 rounded-sm text-base text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LuChevronLeft aria-hidden className="h-4 w-4" />
          Back to {prev.title}
        </Link>
      )}
    </nav>
  )
}
