import type { Metadata } from "next";
export const metadata: Metadata = { title: { absolute: "Admin | AR Ultimate Medical Laboratory" }, robots: { index: false, follow: false } };
export default function AdminRoot({ children }: { children: React.ReactNode }) { return <div className="adm">{children}</div>; }
