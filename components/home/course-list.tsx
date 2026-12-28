import Link from "next/link"

import { CourseParts } from "@/lib/course"
import { StackMark } from "@/components/stack/stack-mark"

/** The seven parts, from the bottom of the stack to the whole of it. */
export function CourseList() {
  return (
    <ol className="border-b">
      {CourseParts.map(({ href, puzzle, label, name, layers }) => (
        <li key={href} className="border-t">
          <Link
            href={`/docs${href}`}
            className="group grid grid-cols-[3.25rem_1fr] items-center gap-x-5 py-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[5rem_1fr] sm:gap-x-8 lg:grid-cols-[6rem_1fr_15rem] lg:py-7"
          >
            <StackMark
              layers={layers}
              className="row-span-2 w-full lg:row-span-1"
            />
            <span className="display text-balance text-[1.4rem] leading-[1.12] transition-colors group-hover:text-primary sm:text-3xl lg:text-[2.25rem]">
              {puzzle}
            </span>
            <span className="col-start-2 mt-1.5 text-base text-muted-foreground lg:col-start-3 lg:mt-0 lg:text-right lg:text-lg">
              {label}: {name}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}
