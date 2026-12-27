import { Documents, UnlistedComingSoon } from "@/settings/documents"

export type Paths =
  | {
      title: string
      href: string
      noLink?: true
      /** Not written yet: greyed out, and so is everything under it. */
      comingSoon?: true
      heading?: string
      items?: Paths[]
    }
  | {
      spacer: true
    }

export const Routes: Paths[] = [...Documents]

type Page = { title: string; href: string }

function isRoute(
  node: Paths
): node is Extract<Paths, { title: string; href: string }> {
  return "title" in node && "href" in node
}

function getAllLinks(node: Paths): Page[] {
  const pages: Page[] = []

  if (isRoute(node) && node.comingSoon) return pages

  if (isRoute(node) && !node.noLink) {
    pages.push({ title: node.title, href: node.href })
  }

  if (isRoute(node) && node.items) {
    node.items.forEach((subNode) => {
      if (isRoute(subNode)) {
        const temp = { ...subNode, href: `${node.href}${subNode.href}` }
        pages.push(...getAllLinks(temp))
      }
    })
  }

  return pages
}

export const PageRoutes = Routes.map((it) => getAllLinks(it)).flat()

function getComingSoon(
  node: Paths,
  parentHref = "",
  inherited = false
): string[] {
  if (!isRoute(node)) return []

  const href = `${parentHref}${node.href}`
  const comingSoon = inherited || node.comingSoon === true
  const children = (node.items ?? []).flatMap((item) =>
    getComingSoon(item, href, comingSoon)
  )
  return comingSoon ? [href, ...children] : children
}

const comingSoonPages = new Set([
  ...UnlistedComingSoon,
  ...Routes.flatMap((route) => getComingSoon(route)),
])

/** Takes the address of a page without `/docs`, such as `/course/part2`. */
export function isComingSoon(href: string): boolean {
  return comingSoonPages.has(href)
}
