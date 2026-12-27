// Something we can explain to the user, with the HTTP status that fits.
export class Problem extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
