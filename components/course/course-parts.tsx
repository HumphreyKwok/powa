import { CourseParts } from "@/lib/course"

import { PuzzleList } from "./puzzle-list"

type CoursePartListProps = {
  /** Also says what the reader has at the end of each part. */
  withOutcome?: boolean
}

/** All parts of the course, each with the puzzle that stands for it. */
export default function CoursePartList({ withOutcome }: CoursePartListProps) {
  return (
    <PuzzleList
      items={CourseParts.map(({ href, puzzle, label, name, outcome }) => ({
        href,
        puzzle,
        title: `${label}: ${name}`,
        detail: withOutcome ? `You will have: ${outcome}` : undefined,
      }))}
    />
  )
}
