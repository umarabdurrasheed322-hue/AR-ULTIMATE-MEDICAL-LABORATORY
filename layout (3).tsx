import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/ui";
import { logoutAction } from "../actions";
export const dynamic = "force-dynamic";
export default async function Protected({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <header className="adm-top">
        <Link href="/admin" className="flex items-center gap-2"><Image src="/brand/logo.png" alt="AR Ultimate Medical Laboratory" width={40} height={39} /><span className="font-bold text-navy">Admin</span></Link>
        <div className="flex items-center gap-2 text-sm">
          <Link href="/" target="_blank" className="adm-link">View site</Link>
          <Link href="/admin/account" className="adm-link hidden sm:inline">{user.name}</Link>
          <form action={logoutAction}><button className="adm-link" type="submit">Sign out</button></form>
        </div>
      </header>
      <AdminNav owner={user.role === "owner"} />
      <main className="adm-main">{children}</main>
    </>
  );
}
