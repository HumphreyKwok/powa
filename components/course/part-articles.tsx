import { getPart } from "@/lib/course"

import { PuzzleList } from "./puzzle-list"

/** The articles of one part, for its overview page. */
export default function PartArticles({ part }: { part: string }) {
  const href = `/course/${part}`
  const match = getPart(href)
  if (!match) throw new Error(`There is no part at ${href}`)

  return <PuzzleList items={match.articles} />
}
