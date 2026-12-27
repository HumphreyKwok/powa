import type { SqlExerciseData } from "@/lib/sql/types"

import { askingBetterQuestions } from "./asking-better-questions"
import { creatingDataSource } from "./creating-data-source"
import { designingTheTables } from "./designing-the-tables"
import { measuringTheTradeOff } from "./measuring-the-trade-off"

export const part1: SqlExerciseData[] = [
  ...creatingDataSource,
  ...designingTheTables,
  ...askingBetterQuestions,
  ...measuringTheTradeOff,
]
