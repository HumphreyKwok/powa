import type { NextFunction, Request, Response } from "express"

// One line of JSON for each request, and never what the user has typed.
export function logRequests(
  request: Request,
  response: Response,
  next: NextFunction
) {
  const start = performance.now()
  const { method, path } = request
  response.on("finish", () => {
    const line = {
      time: new Date().toISOString(),
      method,
      path,
      status: response.statusCode,
      ms: Math.round(performance.now() - start),
      user: response.locals.user?.id,
    }
    console.log(JSON.stringify(line))
  })
  next()
}
