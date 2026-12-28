import { RefObject, useCallback, useEffect, useRef, useState } from "react"

/** The layers start to move when the steps reach this part of the screen... */
const STARTS_AT = 0.92
/** ...and are fully apart here. */
const ENDS_AT = 0.4
/** The time it takes to cover most of the remaining distance. */
const EASE_MS = 150

/** Above each other, and not side by side. */
function isAbove(scene: HTMLElement | null, steps: HTMLElement | null) {
  if (!scene || !steps) return false
  const { left, right } = scene.getBoundingClientRect()
  const text = steps.getBoundingClientRect()
  return left < text.right && right > text.left
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1)

type Options = {
  scene: RefObject<HTMLElement | null>
  steps: RefObject<HTMLElement | null>
  isForcedOpen: boolean
}

/**
 * Writes how far the layers are apart to `--open` on the scene, and returns
 * the step that the reader is looking at, or -1 before the first one.
 */
export function useOpenness({ scene, steps, isForcedOpen }: Options): number {
  const [step, setStep] = useState(-1)
  const isForced = useRef(isForcedOpen)
  const current = useRef(0)
  const frame = useRef(0)

  const wake = useCallback(() => {
    if (frame.current) return
    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    let before = performance.now()

    const getGoal = () => {
      if (isForced.current) return 1
      const top = steps.current?.getBoundingClientRect().top ?? Infinity
      const position = top / window.innerHeight
      // On a tall screen the steps are visible from the beginning. The app
      // still has to be straight and closed until somebody scrolls.
      const start = Math.min(
        STARTS_AT,
        (top + window.scrollY) / window.innerHeight
      )
      return clamp((start - position) / (start - ENDS_AT))
    }

    const tick = (now: number) => {
      const goal = getGoal()
      const share = isReduced ? 1 : 1 - Math.exp((before - now) / EASE_MS)
      const next = current.current + (goal - current.current) * share
      before = now
      current.current = Math.abs(goal - next) < 0.001 ? goal : next
      scene.current?.style.setProperty("--open", current.current.toFixed(4))
      frame.current =
        current.current === goal ? 0 : window.requestAnimationFrame(tick)
    }
    frame.current = window.requestAnimationFrame(tick)
  }, [scene, steps])

  useEffect(() => {
    isForced.current = isForcedOpen
    wake()
  }, [isForcedOpen, wake])

  useEffect(() => {
    const findStep = () => {
      // When the text is below the scene, it is read further down.
      const isStacked = isAbove(scene.current, steps.current)
      const top = steps.current?.getBoundingClientRect().top ?? Infinity
      const line = Math.min(
        window.innerHeight * (isStacked ? 0.75 : 0.5),
        top + window.scrollY - 1
      )
      const items = Array.from(steps.current?.children ?? [])
      const passed = items.filter(
        (item) => item.getBoundingClientRect().top <= line
      )
      setStep(passed.length - 1)
      wake()
    }

    findStep()
    window.addEventListener("scroll", findStep, { passive: true })
    window.addEventListener("resize", findStep)
    return () => {
      window.removeEventListener("scroll", findStep)
      window.removeEventListener("resize", findStep)
      window.cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [scene, steps, wake])

  return step
}
