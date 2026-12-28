import type { LayerName } from "@/components/stack/types"

/** Where a reader begins who does not want to read about the course. */
export const FIRST_ARTICLE = "/docs/course/part1/datasource"

/**
 * The problem that each article starts with. The overviews, the
 * front page and the link to the next article all read it from here.
 */
export const Puzzles: Record<string, string> = {
  "/course/part1/datasource": "You had three coffees, the notebook found one",
  "/course/part1/designing-the-tables":
    "You spent “about forty” on 31 February, and the database accepted it",
  "/course/part1/asking-better-questions":
    "The report is three times too high, and every row in it is correct",
  "/course/part1/measuring-the-trade-off":
    "Two indexes from the same command, one of them makes the query read more",
  "/course/part1/a-database-of-your-own":
    "You did everything right, and one reload deleted it",

  "/course/part2/communicating_with_datasource":
    "The program prints the right answer and never ends",
  "/course/part2/reading-and-writing-from-code":
    "One more coffee for 38.00, and the total is 1,540,038.00",
  "/course/part2/never-trust-the-input":
    "A note of 27 characters deletes your table",
  "/course/part2/all-or-nothing":
    "You paid 218.00, and the database says 180.00",
  "/course/part2/changing-your-mind":
    "The new column is in the file, and it is not in the database",

  "/course/part3/how-data-travels":
    "The browser shows a page, and there is no web server",
  "/course/part3/the_node_runtime":
    "One person asks for a report, and everybody else has to wait",
  "/course/part3/shipping-it-once":
    "It works, you close the laptop, and it is gone",
  "/course/part3/building-the-api":
    "Every answer is 200 OK, including the errors",

  "/course/part4/communicating_with_backend":
    "The server has failed, and your program reports a success",
  "/course/part4/who-is-allowed-to-ask":
    "The browser has blocked the request, and the expense was saved",
  "/course/part4/agreeing-on-the-data": "Nothing fails, and lunch was NaN",
  "/course/part4/when-the-network-fails":
    "You press Save once and have two coffees",

  "/course/part5/the_old_fashioned-react":
    "The number on the screen is wrong, and the database is right",
  "/course/part5/state-and-forms":
    "You buy three coffees, and the list shows one",
  "/course/part5/making-it-presentable":
    "Nothing is broken, and nobody can use it",
  "/course/part5/authenticating-users":
    "You are logged in, and you are reading somebody else’s expenses",

  "/course/part6/what-is-worth-testing":
    "100% covered, every test green, and it has never worked",
  "/course/part6/testing": "You delete the feature, and its test still passes",
  "/course/part6/a-database-for-tests":
    "The test is green, you run it again, and it is red",
  "/course/part6/swapping-a-tool":
    "The web framework is gone, and no user has noticed",

  "/course/part7/making_it_alive":
    "It runs on the server, and nobody could build a second one",
  "/course/part7/a-name-and-a-lock":
    "A stranger in the café reads your password",
  "/course/part7/shipping-it-again":
    "You fixed the bug yesterday, and your users still have it",
  "/course/part7/when-it-breaks-at-night":
    "The backup has run every night, and the file is empty",
}

type PartNote = {
  /** The article whose puzzle stands for the whole part. */
  lead: string
  /** What the reader has at the end of the part. */
  outcome: string
  /** The layers of the application that the part is about. */
  layers: readonly LayerName[]
}

export const PartNotes: Record<string, PartNote> = {
  "/course/part1": {
    lead: "/course/part1/datasource",
    outcome: "a database that refuses expenses that make no sense",
    layers: ["database"],
  },
  "/course/part2": {
    lead: "/course/part2/never-trust-the-input",
    outcome: "a command-line tool that talks to it",
    layers: ["server", "database"],
  },
  "/course/part3": {
    lead: "/course/part3/shipping-it-once",
    outcome: "an API on a rented server",
    layers: ["server"],
  },
  "/course/part4": {
    lead: "/course/part4/when-the-network-fails",
    outcome: "two programs that use the API",
    layers: ["screen", "server"],
  },
  "/course/part5": {
    lead: "/course/part5/the_old_fashioned-react",
    outcome: "an interface with a login",
    layers: ["screen"],
  },
  "/course/part6": {
    lead: "/course/part6/what-is-worth-testing",
    outcome: "tests that notice when something breaks",
    layers: ["screen", "server", "database"],
  },
  "/course/part7": {
    lead: "/course/part7/shipping-it-again",
    outcome: "your own address, and releases that run by themselves",
    layers: ["screen", "server", "database"],
  },
}
