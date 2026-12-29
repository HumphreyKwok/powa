import { Paths } from "@/lib/pageroutes"

export const Documents: Paths[] = [
  {
    title: "Introduction",
    href: "/introduction",
    heading: "Getting started",
    items: [
      {
        title: "High-level Overview",
        href: "/overview",
      },
      {
        title: "Constraints and Trade-offs",
        href: "/tradeoffs",
      },
      {
        title: "Prerequisites",
        href: "/prerequisites",
      },
      {
        title: "Course Curriculum",
        href: "/curriculum",
      },
      {
        title: "Setup",
        href: "/setup",
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: "Part I: Storing Data",
    href: "/course/part1",
    heading: "Course Contents",
    items: [
      {
        title: "Creating Data Source",
        href: "/datasource",
      },
      {
        title: "Designing the Tables",
        href: "/designing-the-tables",
      },
      {
        title: "Asking Better Questions",
        href: "/asking-better-questions",
      },
      {
        title: "Measuring the Trade-off",
        href: "/measuring-the-trade-off",
      },
      {
        title: "A Database of Your Own",
        href: "/a-database-of-your-own",
      },
    ],
  },
  {
    title: "Part II: Manipulating Data",
    href: "/course/part2",
    items: [
      {
        title: "Communicating with Datasource",
        href: "/communicating_with_datasource",
      },
      {
        title: "Reading and Writing from Code",
        href: "/reading-and-writing-from-code",
      },
      {
        title: "Never Trust the Input",
        href: "/never-trust-the-input",
      },
      {
        title: "All or Nothing",
        href: "/all-or-nothing",
      },
      {
        title: "Changing Your Mind",
        href: "/changing-your-mind",
      },
    ],
  },
  {
    title: "Part III: Building Backend",
    href: "/course/part3",
    items: [
      {
        title: "How Data Travels",
        href: "/how-data-travels",
      },
      {
        title: "The Node Runtime",
        href: "/the_node_runtime",
      },
      {
        title: "Shipping It Once",
        href: "/shipping-it-once",
      },
      {
        title: "Building the API",
        href: "/building-the-api",
      },
    ],
  },
  {
    title: "Part IV: Consuming Backend",
    href: "/course/part4",
    items: [
      {
        title: "Communicating With Backend",
        href: "/communicating_with_backend",
      },
      {
        title: "Who Is Allowed to Ask",
        href: "/who-is-allowed-to-ask",
      },
      {
        title: "Agreeing on the Data",
        href: "/agreeing-on-the-data",
      },
      {
        title: "When the Network Fails",
        href: "/when-the-network-fails",
      },
    ],
  },
  {
    title: "Part V: Building Frontend",
    href: "/course/part5",
    items: [
      {
        title: "The Old-fashioned React",
        href: "/the_old_fashioned-react",
      },
      {
        title: "State and Forms",
        href: "/state-and-forms",
      },
      {
        title: "Making It Presentable",
        href: "/making-it-presentable",
      },
      {
        title: "Authenticating Users",
        href: "/authenticating-users",
      },
    ],
  },
  {
    title: "Part VI: Testing",
    href: "/course/part6",
    items: [
      {
        title: "What Is Worth Testing",
        href: "/what-is-worth-testing",
      },
      {
        title: "Testing your Endpoints",
        href: "/testing",
      },
      {
        title: "A Database for Tests",
        href: "/a-database-for-tests",
      },
      {
        title: "Swapping a Tool",
        href: "/swapping-a-tool",
      },
    ],
  },
  {
    title: "Part VII: Deployment",
    href: "/course/part7",
    items: [
      {
        title: "Making it Alive",
        href: "/making_it_alive",
      },
      {
        title: "A Name and a Lock",
        href: "/a-name-and-a-lock",
      },
      {
        title: "Shipping It Again",
        href: "/shipping-it-again",
      },
      {
        title: "When It Breaks at Night",
        href: "/when-it-breaks-at-night",
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: "Overview",
    href: "/programming",
    heading: "Programming Knowledge",
  },
  {
    title: "JavaScript",
    href: "/programming/javascript",
    items: [
      {
        title: "ES6 Syntax",
        href: "/es6",
      },
    ],
  },
  {
    title: "TypeScript",
    href: "/programming/typescript",
    items: [
      {
        title: "Types",
        href: "/types",
      },
    ],
  },
  {
    title: "React",
    href: "/programming/react",
    items: [
      {
        title: "React Hooks",
        href: "/hooks",
      },
    ],
  },
  {
    spacer: true,
  },
  {
    title: "Overview",
    href: "/tooling",
    heading: "Tooling",
  },
  {
    title: "Git & GitHub",
    href: "/tooling/git_github",
    items: [
      {
        title: "Version Control",
        href: "/version_control",
      },
    ],
  },
  {
    title: "Prisma",
    href: "/tooling/prisma",
    items: [
      {
        title: "What are Object-Relational Mappers?",
        href: "/orms",
      },
    ],
  },
  {
    title: "TailwindCSS",
    href: "/tooling/tailwind",
    items: [
      {
        title: "The Magic Behind TailwindCSS",
        href: "/the_magic_behind_tailwind",
      },
    ],
  },
  {
    title: "Docker",
    href: "/tooling/docker",
    items: [
      {
        title: "Containerisation",
        href: "/containerisation",
      },
    ],
  },
  {
    title: "Kubernetes",
    href: "/tooling/kubernetes",
    items: [
      {
        title: "Kubernetes Engines",
        href: "/kubernetes_engines",
      },
    ],
  },
  {
    title: "Working with an AI Assistant",
    href: "/tooling/ai_assistant",
  },
]

/** Overview pages that are not written yet and have no entry in the sidebar. */
export const UnlistedComingSoon: string[] = []

/**
 * Pages that Humphrey wrote himself, so the notice about AI is not shown on
 * them. Add a page here once it is rewritten.
 */
export const HandWritten = ["/introduction", "/introduction/overview"]
