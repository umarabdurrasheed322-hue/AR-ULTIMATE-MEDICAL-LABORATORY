import { requireUser } from "@/lib/auth";
import { ActionForm, Field, Submit } from "@/components/admin/ui";
import { changeOwnPassword } from "../../actions";
export default async function Account() {
  const u = await requireUser();
  return (<><h1 className="adm-h1">My account</h1><p className="adm-hint">{u.name} · {u.email} · {u.role}</p>
    <section className="adm-card"><h2 className="adm-h2">Change password</h2><ActionForm action={changeOwnPassword} className="adm-form">
      <Field name="current" label="Current password"><input id="current" name="current" type="password" autoComplete="current-password" className="input" /></Field>
      <Field name="password" label="New password" hint="10+ characters with letters and a number."><input id="password" name="password" type="password" autoComplete="new-password" className="input" /></Field>
      <Field name="again" label="New password again"><input id="again" name="again" type="password" autoComplete="new-password" className="input" /></Field><Submit>Change password</Submit></ActionForm></section></>);
}
