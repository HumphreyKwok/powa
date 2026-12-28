import { Fragment } from "react"

import { isComingSoon, PageRoutes } from "@/lib/pageroutes"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

/** Pages that can be opened, and have no entry in the sidebar. */
const UNLISTED_TITLES: Record<string, string> = {
  "/course": "Course Contents",
}

/** The pages above this one. Its own title is the heading right below. */
export default function PageBreadcrumb({ paths }: { paths: string[] }) {
  const ancestors = paths
    .slice(0, -1)
    .map((path, index) => ({
      title: path,
      href: `/${paths.slice(0, index + 1).join("/")}`,
    }))
    .map(({ title, href }) => ({ title: findTitle(href, title), href }))

  if (ancestors.length === 0) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {ancestors.map(({ title, href }, index) => (
          <Fragment key={href}>
            {index > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {isComingSoon(href) ? (
                title
              ) : (
                <BreadcrumbLink href={`/docs${href}`}>{title}</BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function findTitle(href: string, path: string): string {
  const page = PageRoutes.find((route) => route.href === href)
  return page?.title ?? UNLISTED_TITLES[href] ?? toTitleCase(path)
}

function toTitleCase(input: string): string {
  return input
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
