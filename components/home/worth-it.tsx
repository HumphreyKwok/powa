import Link from "next/link"
import { FIRST_ARTICLE } from "@/settings/course"

const COLUMNS = [
  {
    title: "What you get",
    items: [
      "An expense tracker on the internet, with a login. It is not exciting, but it has every piece that a large application has.",
      "You know why it works, and where to look when it does not.",
    ],
  },
  {
    title: "What you pay",
    items: [
      "Ten days, assuming that nothing goes wrong. Things will go wrong, and some of them on purpose.",
      "A few dollars for a small server and a domain name. You can skip both and still follow most of it.",
    ],
  },
] as const

/** The course has to answer the same question as every tool in it. */
export function WorthIt() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid w-full max-w-[84rem] gap-x-16 gap-y-10 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:py-28">
        <h2 className="display text-balance text-4xl leading-[1.02] sm:text-6xl">
          Is it worth ten days?
        </h2>
        <div>
          <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {COLUMNS.map(({ title, items }) => (
              <div key={title}>
                <h3 className="border-b-2 border-current pb-3 text-xl font-semibold">
                  {title}
                </h3>
                <ul className="mt-4 space-y-4 text-lg leading-relaxed">
                  {items.map((item) => (
                    <li key={item} className="text-pretty">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 max-w-[38rem] text-pretty text-lg leading-relaxed">
            It depends. If you know what a variable and a loop are, it probably
            is. If you do not, learn those first. If you already ship
            applications for a living, you might be bored.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 text-lg">
            <Link
              href={FIRST_ARTICLE}
              className="rounded-md bg-primary-foreground px-7 py-4 font-semibold text-primary transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
            >
              Start with the data
            </Link>
            <Link
              href="/docs/introduction/prerequisites"
              className="font-semibold underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground"
            >
              Test yourself first
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
