/** Small server-side validators (no dependencies). Every admin action validates here, never trusting the browser. */
export type Errors = Record<string, string>;
export const clean = (v: FormDataEntryValue | null | undefined, max = 500) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\r\n/g, "\n").trim().slice(0, max);
export function req(e: Errors, key: string, v: string, label: string, min = 1) { if (v.length < min) e[key] = `${label} is required.`; return v; }
/** Naira price: blank => null (price on request); otherwise a whole number 0..10,000,000. */
export function price(e: Errors, key: string, raw: string, optional = true): number | null {
  const s = raw.replace(/[₦,\s]/g, ""); if (!s) { if (!optional) e[key] = "Enter a price."; return null; }
  if (!/^\d{1,8}$/.test(s) || Number(s) > 10_000_000) { e[key] = "Enter a whole number in naira, e.g. 4500."; return null; }
  return Number(s);
}
export const oneOf = <T extends string>(e: Errors, key: string, v: string, allowed: readonly T[], label: string): T => { if (!allowed.includes(v as T)) e[key] = `Choose a valid ${label}.`; return v as T; };
export const lines = (raw: string, maxLines = 40, maxLen = 160) => raw.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, maxLines).map((l) => l.slice(0, maxLen));
export const isEmail = (s: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(s);
export const digitsOnly = (s: string) => s.replace(/\D/g, "");
export const naira = (n: number | null | undefined) => (n == null ? "" : "₦" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","));
