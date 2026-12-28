import type { SqlOutcome } from "@/lib/sql/types"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const MAX_ROWS = 100

export function SqlResult({ outcome }: { outcome: SqlOutcome | null }) {
  if (!outcome) {
    return (
      <p className="!my-0 text-muted-foreground">
        The result of your query will show up here.
      </p>
    )
  }

  if (!outcome.ok) {
    return (
      <p className="!my-0 whitespace-pre-wrap break-words font-code text-xs text-red-700 dark:text-red-300">
        ERROR: {outcome.message}
      </p>
    )
  }

  if (outcome.columns.length === 0) {
    return <p className="!my-0">Done. This statement returns no rows.</p>
  }

  const hiddenRows = outcome.rows.length - MAX_ROWS

  return (
    <>
      <Table className="sql-result !my-0 font-code">
        <TableHeader>
          <TableRow>
            {outcome.columns.map((column, index) => (
              <TableHead key={index} className="h-auto whitespace-nowrap">
                {column}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {outcome.rows.slice(0, MAX_ROWS).map((row, rowIndex) => (
            <TableRow key={rowIndex}>
              {row.map((value, index) => (
                <TableCell key={index} className="whitespace-pre">
                  {value}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {hiddenRows > 0 && (
        <p className="!mb-0 !mt-2 text-xs text-muted-foreground">
          Showing the first {MAX_ROWS} rows, {hiddenRows} more are hidden.
        </p>
      )}
      {outcome.rows.length === 0 && (
        <p className="!mb-0 !mt-2 text-xs text-muted-foreground">No rows.</p>
      )}
    </>
  )
}
