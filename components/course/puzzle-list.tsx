import Link from "next/link"

export type PuzzleItem = {
  href: string
  puzzle: string
  title: string
  detail?: string
}

/** Problems, each one opens the page that explains it. */
export function PuzzleList({ items }: { items: readonly PuzzleItem[] }) {
  return (
    <ol className="not-prose !my-0 list-none border-b !p-0">
      {items.map(({ href, puzzle, title, detail }) => (
        <li key={href} className="!my-0 border-t !p-0">
          <Link
            href={`/docs${href}`}
            className="group block rounded-sm py-5 !no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="display-small block text-pretty text-xl leading-snug text-foreground transition-colors group-hover:text-primary sm:text-[1.4rem]">
              {puzzle}
            </span>
            <span className="mt-1.5 block text-base text-muted-foreground">
              {title}
              {detail && <span className="block">{detail}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
