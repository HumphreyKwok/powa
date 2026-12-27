/** Renders the parts of a sentence between backticks as inline code. */
export function CodeText({ children }: { children: string }) {
  return (
    <>
      {children
        .split("`")
        .map((part, index) =>
          index % 2 === 1 ? <code key={index}>{part}</code> : part
        )}
    </>
  )
}
