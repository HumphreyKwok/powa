import { Fragment } from "react"

import { isComingSoon } from "@/lib/pageroutes"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export default function PageBreadcrumb({ paths }: { paths: string[] }) {
  return (
    <div className="pb-5">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink>Docs</BreadcrumbLink>
          </BreadcrumbItem>

          {paths.map((path, index) => {
            const page = `/${paths.slice(0, index + 1).join("/")}`
            const href = `/docs${page}`

            return (
              <Fragment key={path}>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {index < paths.length - 1 ? (
                    isComingSoon(page) ? (
                      toTitleCase(path)
                    ) : (
                      <BreadcrumbLink href={href} className="a">
                        {toTitleCase(path)}
                      </BreadcrumbLink>
                    )
                  ) : (
                    <BreadcrumbPage className="b">
                      {toTitleCase(path)}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  )
}

function toTitleCase(input: string): string {
  const words = input.split("-")
  const capitalizedWords = words.map(
    (word) => word.charAt(0).toUpperCase() + word.slice(1) //can be replaced using tailwind first-letter:uppercase
  )
  return capitalizedWords.join(" ")
}
