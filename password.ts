import crypto from "node:crypto";
const N = 16384, KEYLEN = 64;
const scrypt = (pw: string, salt: Buffer, n = N): Promise<Buffer> => new Promise((res, rej) => crypto.scrypt(pw, salt, KEYLEN, { N: n, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));
export async function hashPassword(pw: string): Promise<string> { const salt = crypto.randomBytes(16); return `scrypt$${N}$${salt.toString("base64")}$${(await scrypt(pw, salt)).toString("base64")}`; }
export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [alg, n, s, h] = stored.split("$"); if (alg !== "scrypt" || !s || !h) return false;
  const want = Buffer.from(h, "base64"), got = await scrypt(pw, Buffer.from(s, "base64"), Number(n)); return want.length === got.length && crypto.timingSafeEqual(want, got);
}
