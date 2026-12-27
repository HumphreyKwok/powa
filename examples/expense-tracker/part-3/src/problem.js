// Something we can explain to the user, with the HTTP status that fits.
export class Problem extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
