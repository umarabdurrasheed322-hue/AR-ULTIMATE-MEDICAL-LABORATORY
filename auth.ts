import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "./db";
import { verifyPassword } from "./password";
const COOKIE = "ar_admin", DAYS = 14, MAX_FAILS = 5, LOCK_MIN = 15;
export type User = { id: number; email: string; name: string; role: "owner" | "editor" };
const sha = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const DUMMY = "scrypt$16384$AAAAAAAAAAAAAAAAAAAAAA==$" + Buffer.alloc(64).toString("base64");

export async function login(email: string, password: string): Promise<{ user?: User; error?: string }> {
  const generic = "Incorrect email or password.";
  const u = (await q("select id,email,name,role,password_hash,active,failed_count,locked_until, (locked_until is not null and locked_until > now()) as locked, ceil(extract(epoch from (locked_until - now()))/60)::int as mins from users where lower(email)=lower($1)", [email.trim()]))[0];
  if (!u) { await verifyPassword(password, DUMMY); return { error: generic }; }
  if (u.locked) return { error: `Too many attempts. Try again in ${u.mins} minute${u.mins === 1 ? "" : "s"}.` };
  if (!u.active || !(await verifyPassword(password, u.password_hash))) {
    const fails = u.failed_count + 1;
    if (fails >= MAX_FAILS) await q("update users set failed_count=0, locked_until = now() + make_interval(mins => $2::int) where id=$1", [u.id, LOCK_MIN]);
    else await q("update users set failed_count=$2::int where id=$1", [u.id, fails]);
    return { error: generic };
  }
  await q("update users set failed_count=0, locked_until=null, last_login=now() where id=$1", [u.id]);
  const token = crypto.randomBytes(32).toString("base64url");
  await q("insert into sessions(token_hash,user_id,expires_at) values($1,$2, now() + make_interval(days => $3::int))", [sha(token), u.id, DAYS]);
  await q("delete from sessions where expires_at < now()");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
  return { user: { id: u.id, email: u.email, name: u.name, role: u.role } };
}
export async function getUser(): Promise<User | null> {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const r = (await q("select u.id,u.email,u.name,u.role from sessions s join users u on u.id=s.user_id where s.token_hash=$1 and s.expires_at > now() and u.active", [sha(t)]))[0];
  return r ? { id: r.id, email: r.email, name: r.name, role: r.role } : null;
}
/** Call at the top of every admin page AND every admin server action. */
export async function requireUser(role?: "owner"): Promise<User> {
  const u = await getUser(); if (!u) redirect("/admin/login");
  if (role === "owner" && u.role !== "owner") redirect("/admin?denied=1");
  return u;
}
export async function logout() {
  const jar = await cookies(), t = jar.get(COOKIE)?.value;
  if (t) await q("delete from sessions where token_hash=$1", [sha(t)]);
  jar.delete(COOKIE);
}
export async function noAdminYet(): Promise<boolean> { return Number((await q("select count(*)::int c from users"))[0].c) === 0; }
