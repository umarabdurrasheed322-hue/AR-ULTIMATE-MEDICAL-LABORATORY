import Image from "next/image";
import { redirect } from "next/navigation";
import { ActionForm, Field, Submit } from "@/components/admin/ui";
import { loginAction } from "../actions";
import { getUser, noAdminYet } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Login() {
  if (await getUser()) redirect("/admin");
  const none = await noAdminYet();
  return (
    <div className="adm-login">
      <div className="adm-card">
        <div className="flex items-center gap-3"><Image src="/brand/logo.png" alt="" width={56} height={55} /><div><p className="logo-a !text-lg">AR ULTIMATE</p><p className="logo-b">ADMIN DASHBOARD</p></div></div>
        <h1 className="mt-5 text-2xl">Sign in</h1>
        {none && <p className="adm-msg bad mt-3">No administrator exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD on the server, then restart.</p>}
        <ActionForm action={loginAction} className="mt-4 grid gap-4">
          <Field name="email" label="Email"><input id="email" name="email" type="email" autoComplete="username" className="input" required /></Field>
          <Field name="password" label="Password"><input id="password" name="password" type="password" autoComplete="current-password" className="input" required /></Field>
          <Submit>Sign in</Submit>
        </ActionForm>
        <p className="adm-hint mt-4">Authorised staff only. Sessions are protected and every change is recorded.</p>
      </div>
    </div>
  );
}
