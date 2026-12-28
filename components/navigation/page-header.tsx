import { StackMark } from "@/components/stack/stack-mark"
import type { LayerName } from "@/components/stack/types"

type PageHeaderProps = {
  title: string
  description?: string
  /** The layers a part is about, only its overview has them. */
  layers?: readonly LayerName[]
}

export default function PageHeader({
  title,
  description,
  layers,
}: PageHeaderProps) {
  return (
    <header className="mb-10 mt-5 flex flex-col-reverse items-start gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
      <div className="min-w-0">
        <h1 className="display text-balance text-4xl leading-[1.04] sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-[40rem] text-xl leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {layers && (
        <StackMark layers={layers} className="w-24 shrink-0 lg:w-36 xl:w-44" />
      )}
    </header>
  )
}
