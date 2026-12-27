import type { NextFunction, Request, Response } from "express"

import { Problem } from "./problem.ts"
import { findUser, SESSION_DAYS } from "./users.ts"

const COOKIE = "session"
const DAY_MS = 24 * 60 * 60 * 1000

export function readToken(request: Request): string {
  const cookies = (request.get("Cookie") ?? "").split("; ")
  const found = cookies.find((cookie) => cookie.startsWith(`${COOKIE}=`))
  return found?.slice(COOKIE.length + 1) ?? ""
}

export function setToken(response: Response, token: string) {
  response.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.SECURE_COOKIE === "true",
    maxAge: SESSION_DAYS * DAY_MS,
  })
}

export function clearToken(response: Response) {
  response.clearCookie(COOKIE)
}

export async function requireUser(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const user = await findUser(readToken(request))
  if (!user) throw new Problem(401, "Please log in")
  response.locals.user = user
  next()
}
