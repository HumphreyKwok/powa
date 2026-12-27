import type { SqlExerciseData } from "@/lib/sql/types"

import { part1 } from "./part1"
import { part2 } from "./part2"

const exercises = new Map(
  [...part1, ...part2].map((exercise): [string, SqlExerciseData] => [
    exercise.id,
    exercise,
  ])
)

export function findExercise(id: string): SqlExerciseData {
  const exercise = exercises.get(id)
  if (!exercise) throw new Error(`Unknown SQL exercise: "${id}"`)
  return exercise
}
