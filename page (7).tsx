import { q } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ActionForm, Field, Submit, ConfirmButton } from "@/components/admin/ui";
import { createUser, setUserActive, resetUserPassword } from "../../actions";
export default async function Users({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const me = await requireUser("owner"); const sp = await searchParams;
  const rows = await q("select id,email,name,role,active,to_char(last_login at time zone 'Africa/Lagos','DD Mon YYYY, HH24:MI') as last from users order by id");
  return (<>
    <h1 className="adm-h1">Users</h1><p className="adm-hint">Owners can manage users. Editors can change tests, prices, packages and content.</p>
    {sp.saved && <p className="adm-msg ok">{sp.saved}</p>}{sp.error && <p className="adm-msg bad">{sp.error}</p>}
    <section className="adm-card"><h2 className="adm-h2">Add a user</h2><ActionForm action={createUser} className="adm-form">
      <Field name="name" label="Name" id="un"><input id="un" name="name" className="input" /></Field><Field name="email" label="Email" id="ue"><input id="ue" name="email" type="email" className="input" /></Field>
      <div className="adm-two"><Field name="role" label="Role" id="ur"><select id="ur" name="role" className="input" defaultValue="editor"><option value="editor">Editor</option><option value="owner">Owner</option></select></Field>
        <Field name="password" label="Starting password" id="up" hint="10+ characters with a number."><input id="up" name="password" type="text" autoComplete="off" className="input" /></Field></div><Submit>Create account</Submit></ActionForm></section>
    <ul className="adm-list">{rows.map((u) => (<li key={u.id}>
      <div className="adm-li-head"><span className="adm-li-name">{u.name} <span className="adm-hint">({u.role})</span></span><span className={`adm-badge ${u.active ? "published" : "inactive"}`}>{u.active ? "Active" : "Disabled"}</span></div>
      <p className="adm-hint">{u.email} · last sign-in {u.last ?? "never"}</p>
      <ActionForm action={resetUserPassword} className="adm-quick"><input type="hidden" name="id" value={u.id} /><input name="password" type="text" autoComplete="off" className="input" placeholder="New password" aria-label={`New password for ${u.email}`} /><Submit kind="ghost">Reset</Submit></ActionForm>
      {u.id !== me.id && <form action={setUserActive} className="mt-2"><input type="hidden" name="id" value={u.id} /><input type="hidden" name="active" value={u.active ? "0" : "1"} /><ConfirmButton kind="ghost" message={u.active ? `Disable ${u.email}? They will be signed out.` : `Enable ${u.email}?`}>{u.active ? "Disable account" : "Enable account"}</ConfirmButton></form>}</li>))}</ul>
  </>);
}
