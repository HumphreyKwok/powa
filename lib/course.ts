import { PartNotes, Puzzles } from "@/settings/course"

import { PageRoutes } from "@/lib/pageroutes"
import type { LayerName } from "@/components/stack/types"

export type Article = { title: string; href: string; puzzle: string }

export type Part = {
  /** Such as "Part III". */
  label: string
  /** Such as "Building Backend". */
  name: string
  href: string
  puzzle: string
  outcome: string
  layers: readonly LayerName[]
  articles: Article[]
}

const PART_HREF = /^\/course\/part\d+$/

/** Takes the address of a page without `/docs`, such as `/course/part1`. */
export function getPuzzle(href: string): string | undefined {
  return Puzzles[href]
}

function requirePuzzle(href: string): string {
  const puzzle = getPuzzle(href)
  if (!puzzle) throw new Error(`Add a puzzle for ${href} in settings/course.ts`)
  return puzzle
}

function toPart({ title, href }: { title: string; href: string }): Part {
  const note = PartNotes[href]
  if (!note) throw new Error(`Add a note for ${href} in settings/course.ts`)

  const [label, name] = title.split(": ")
  const articles = PageRoutes.filter((page) =>
    page.href.startsWith(`${href}/`)
  ).map((page) => ({ ...page, puzzle: requirePuzzle(page.href) }))

  return {
    label,
    name: name ?? title,
    href,
    puzzle: requirePuzzle(note.lead),
    outcome: note.outcome,
    layers: note.layers,
    articles,
  }
}

export const CourseParts: Part[] = PageRoutes.filter((page) =>
  PART_HREF.test(page.href)
).map(toPart)

/** Returns nothing for pages that are not the overview of a part. */
export function getPart(href: string): Part | undefined {
  return CourseParts.find((part) => part.href === href)
}
