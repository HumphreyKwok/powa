import type { Metadata } from "next"
import Link from "next/link"
import { FIRST_ARTICLE } from "@/settings/course"

import { CourseList } from "@/components/home/course-list"
import { FourQuestions } from "@/components/home/four-questions"
import { WorthIt } from "@/components/home/worth-it"
import { StackStory } from "@/components/stack/stack-story"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

function Intro() {
  return (
    <>
      <h1 className="display text-balance text-[3.1rem] leading-[0.95] sm:text-7xl lg:text-[min(6.4vw,6.25rem)]">
        What is a web app, actually?
      </h1>
      <p className="mt-5 max-w-[27rem] text-lg leading-relaxed lg:mt-8 lg:text-xl lg:leading-relaxed">
        As far as I can tell, it stores information, delivers it, and shows it
        to people. That&apos;s it. You do not have to believe me, press Save and
        look inside.
      </p>
      <p className="mt-4 lg:mt-9">
        <Link
          href={FIRST_ARTICLE}
          className="rounded-sm font-semibold underline decoration-primary decoration-[3px] underline-offset-[6px] lg:text-lg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Skip to the course
        </Link>
      </p>
    </>
  )
}

export default function Home() {
  return (
    <main className="w-full flex-1">
      <StackStory intro={<Intro />} />

      <section className="mx-auto w-full max-w-[84rem] px-5 py-20 sm:px-8 lg:py-36">
        <h2 className="display max-w-[56rem] text-balance text-4xl leading-[1.02] sm:text-6xl lg:text-7xl">
          Which tool is the best?
        </h2>
        <p className="mt-6 max-w-[38rem] text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
          Best for what? Ask ten engineers, and you will most likely get ten
          answers and an argument. So we ask four other questions about every
          tool in this course, and that is where the name POWA comes from. The
          answers depend on the tool, the questions do not.
        </p>
        <div className="mt-12 lg:mt-16">
          <FourQuestions />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[84rem] px-5 pb-20 sm:px-8 lg:pb-36">
        <h2 className="display text-balance text-4xl leading-[1.02] sm:text-6xl lg:text-7xl">
          Problems you will solve
        </h2>
        <p className="mb-10 mt-6 max-w-[38rem] text-lg leading-relaxed lg:mb-14 lg:text-xl lg:leading-relaxed">
          Every part of the course starts with a problem like one of these, and
          it is over when you can explain why it happened.
        </p>
        <CourseList />
      </section>

      <WorthIt />
    </main>
  )
}
