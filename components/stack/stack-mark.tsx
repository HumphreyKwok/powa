import type { LayerName } from "./types"

const LAYERS: readonly { name: LayerName; y: number; fill: string }[] = [
  { name: "database", y: 50, fill: "var(--stack-database)" },
  { name: "server", y: 32, fill: "var(--stack-server)" },
  { name: "screen", y: 14, fill: "var(--stack-screen)" },
]

const HALF_WIDTH = 30
const HALF_HEIGHT = 12
const THICKNESS = 4

function getTop(y: number) {
  return `M34 ${y - HALF_HEIGHT} l${HALF_WIDTH} ${HALF_HEIGHT} l-${HALF_WIDTH} ${HALF_HEIGHT} l-${HALF_WIDTH} -${HALF_HEIGHT} z`
}

function getSide(y: number) {
  return `M4 ${y} v${THICKNESS} l${HALF_WIDTH} ${HALF_HEIGHT} l${HALF_WIDTH} -${HALF_HEIGHT} v-${THICKNESS} l-${HALF_WIDTH} ${HALF_HEIGHT} z`
}

type StackMarkProps = {
  /** The layers that are filled, the others are only drawn as outlines. */
  layers: readonly LayerName[]
  className?: string
}

/** The front page in one small picture: which layers a part is about. */
export function StackMark({ layers, className }: StackMarkProps) {
  return (
    <svg
      viewBox="0 0 68 68"
      className={className}
      role="img"
      aria-label={`This part is about the ${layers.join(", the ")}`}
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinejoin="round"
    >
      {LAYERS.map(({ name, y, fill }) => {
        const isFilled = layers.includes(name)
        return (
          <g key={name} opacity={isFilled ? 1 : 0.4}>
            <path
              d={getSide(y)}
              fill={
                isFilled
                  ? `color-mix(in oklab, ${fill}, var(--stack-edge) 45%)`
                  : "hsl(var(--background))"
              }
            />
            <path
              d={getTop(y)}
              fill={isFilled ? fill : "hsl(var(--background))"}
            />
          </g>
        )
      })}
    </svg>
  )
}
