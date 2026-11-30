"use client";
import { createContext, startTransition, useActionState, useContext, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
type S = { ok?: boolean; message?: string; errors?: Record<string, string> };
const Ctx = createContext<S & { pending: boolean }>({ pending: false });
/** Wraps a server action. Fields keep what you typed if validation fails (we submit manually so React does not reset the form). */
export function ActionForm({ action, children, className = "" }: { action: (s: S, fd: FormData) => Promise<S>; children: ReactNode; className?: string }) {
  const [state, run, pending] = useActionState(action, {} as S);
  return (
    <Ctx.Provider value={{ ...state, pending }}>
      <form noValidate className={className} onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; const sub = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null; startTransition(() => run(new FormData(f, sub))); }}>
        {children}<Msg />
      </form>
    </Ctx.Provider>
  );
}
export function Msg() { const s = useContext(Ctx); return s.message ? <p role={s.ok ? "status" : "alert"} className={`adm-msg ${s.ok ? "ok" : "bad"}`}>{s.message}</p> : null; }
export function Field({ name, id, label, hint, children, className = "" }: { name: string; id?: string; label: string; hint?: string; children: ReactNode; className?: string }) {
  const s = useContext(Ctx), err = s.errors?.[name];
  return <div className={`adm-field ${className}`}><label htmlFor={id ?? name}>{label}</label>{children}{err ? <p className="adm-err" role="alert">{err}</p> : hint ? <p className="adm-hint">{hint}</p> : null}</div>;
}
export function Submit({ children, intent, kind = "primary", confirm }: { children: ReactNode; intent?: string; kind?: "primary" | "ghost" | "danger"; confirm?: string }) {
  const s = useContext(Ctx);
  return <button type="submit" name={intent ? "intent" : undefined} value={intent} disabled={s.pending} className={`btn adm-btn ${kind === "primary" ? "btn-green" : kind === "danger" ? "btn-danger" : "btn-ghost"}`} onClick={confirm ? (e) => { if (!window.confirm(confirm)) e.preventDefault(); } : undefined}>{s.pending ? "Saving…" : children}</button>;
}
/** Submit button for plain <form action={serverAction}> forms that need a confirmation (deleting, disabling). */
export function ConfirmButton({ message, children, kind = "danger" }: { message: string; children: ReactNode; kind?: "danger" | "ghost" }) {
  return <button type="submit" className={`btn adm-btn ${kind === "danger" ? "btn-danger" : "btn-ghost"}`} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>{children}</button>;
}
const LINKS: [string, string][] = [["/admin", "Dashboard"], ["/admin/tests", "Tests & prices"], ["/admin/packages", "Packages"], ["/admin/categories", "Categories"], ["/admin/services", "Services"], ["/admin/content", "Website content"], ["/admin/faqs", "FAQs"], ["/admin/history", "History"]];
export function AdminNav({ owner }: { owner: boolean }) {
  const p = usePathname(); const links = owner ? [...LINKS, ["/admin/users", "Users"] as [string, string]] : LINKS;
  return <nav className="adm-nav" aria-label="Admin">{links.map(([h, l]) => <Link key={h} href={h} aria-current={(h === "/admin" ? p === h : p.startsWith(h)) ? "page" : undefined}>{l}</Link>)}</nav>;
}
