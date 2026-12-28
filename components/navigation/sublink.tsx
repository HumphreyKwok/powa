import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { LuChevronDown, LuChevronRight } from "react-icons/lu"

import { Paths } from "@/lib/pageroutes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { SheetClose } from "@/components/ui/sheet"
import Anchor from "@/components/navigation/anchor"

function isRoute(
  item: Paths
): item is Extract<Paths, { title: string; href: string }> {
  return "title" in item && "href" in item
}

export default function SubLink(
  props: Paths & {
    level: number
    isSheet: boolean
    isParentComingSoon?: boolean
  }
) {
  const path = usePathname()
  const isCurrent =
    isRoute(props) && (path === props.href || path.startsWith(`${props.href}/`))
  // Open from the first paint, so that the menu does not move while loading.
  const [isOpen, setIsOpen] = useState(isCurrent)

  useEffect(() => {
    if (isCurrent) setIsOpen(true)
  }, [isCurrent])

  if (!isRoute(props)) {
    return null
  }

  const { title, href, items, noLink, level, isSheet } = props
  const isParentComingSoon = props.isParentComingSoon ?? false
  const comingSoon = isParentComingSoon || props.comingSoon === true

  const Comp = (
    <Anchor activeClassName="text-primary text-sm font-medium" href={href}>
      {title}
    </Anchor>
  )

  const titleOrLink = comingSoon ? (
    <Anchor disabled className="text-sm text-muted-foreground" href={href}>
      {title}
      {!isParentComingSoon && (
        <span className="block text-xs">Coming soon</span>
      )}
    </Anchor>
  ) : !noLink ? (
    isSheet ? (
      <SheetClose asChild>{Comp}</SheetClose>
    ) : (
      Comp
    )
  ) : (
    <h2 className="font-medium text-primary sm:text-sm">{title}</h2>
  )

  if (!items) {
    return <div className="flex flex-col text-sm">{titleOrLink}</div>
  }

  return (
    <div className="flex flex-col w-full gap-1">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center gap- text-sm mr-3">
          {titleOrLink}
          <CollapsibleTrigger asChild>
            <Button className="ml-auto h-6 w-6" variant="link" size="icon">
              {!isOpen ? (
                <LuChevronRight className="h-[0.9rem] w-[0.9rem]" />
              ) : (
                <LuChevronDown className="h-[0.9rem] w-[0.9rem]" />
              )}
              <span className="sr-only">Toggle</span>
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="CollapsibleContent">
          <div
            className={cn(
              "mt-2.5 flex flex-col items-start gap-3 pl-4 text-sm border-l text-neutral-800 dark:text-neutral-300/85",
              level > 0 && "ml-1 pl-4 border-l"
            )}
          >
            {items?.map((innerLink) => {
              if (!isRoute(innerLink)) {
                return null
              }

              const modifiedItems = {
                ...innerLink,
                href: `${href}${innerLink.href}`,
                level: level + 1,
                isSheet,
                isParentComingSoon: comingSoon,
              }

              return <SubLink key={modifiedItems.href} {...modifiedItems} />
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
