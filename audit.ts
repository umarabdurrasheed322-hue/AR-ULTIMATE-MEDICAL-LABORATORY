import { q } from "./db";
import type { User } from "./auth";
type Json = Record<string, unknown>;
export async function audit(user: Pick<User, "id" | "email"> | null, action: string, entity: string, entityId: number | null, entityName: string, changes: Json = {}) {
  await q("insert into audit_log(user_id,user_email,action,entity,entity_id,entity_name,changes) values($1,$2,$3,$4,$5,$6,$7::jsonb)", [user?.id ?? null, user?.email ?? "system", action, entity, entityId, entityName, JSON.stringify(changes)]);
}
/** Field-level diff for the change history ({field:{from,to}}). */
export function diff(before: Json | undefined, after: Json): Json {
  const out: Json = {}; for (const k of Object.keys(after)) { const a = before?.[k] ?? null, b = after[k] ?? null; if (JSON.stringify(a) !== JSON.stringify(b)) out[k] = { from: a, to: b }; } return out;
}
