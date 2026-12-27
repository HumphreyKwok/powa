import type { SqlExerciseData } from "@/lib/sql/types"

import { part1 } from "./part1"

const exercises = new Map(
  [...part1].map((exercise): [string, SqlExerciseData] => [
    exercise.id,
    exercise,
  ])
)

export function findExercise(id: string): SqlExerciseData {
  const exercise = exercises.get(id)
  if (!exercise) throw new Error(`Unknown SQL exercise: "${id}"`)
  return exercise
}
