import { randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const KEY_LENGTH = 32

const derive = promisify<string, Buffer, number, object, Buffer>(scrypt)

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16)
  const key = await derive(password, salt, KEY_LENGTH, COST)
  return `${salt.toString("hex")}:${key.toString("hex")}`
}

export async function isPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [salt = "", key = ""] = stored.split(":")
  const expected = Buffer.from(key, "hex")
  const actual = await derive(
    password,
    Buffer.from(salt, "hex"),
    KEY_LENGTH,
    COST
  )
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
