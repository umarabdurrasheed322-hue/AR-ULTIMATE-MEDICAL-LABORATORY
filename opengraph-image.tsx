import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";
import { siteConfig } from "@/config/site";
export const alt = siteConfig.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";
export default function Image() {
  const logo = "data:image/png;base64," + fs.readFileSync(path.join(process.cwd(), "public/brand/logo.png")).toString("base64");
  return new ImageResponse(
    <div style={{ display: "flex", alignItems: "center", gap: 56, width: "100%", height: "100%", background: "#0a2248", color: "#fff", padding: 80 }}>
      <div style={{ display: "flex", background: "#fff", borderRadius: 40, padding: 28 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={logo} width={260} height={253} alt="" /></div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700 }}>{siteConfig.name}</div>
        <div style={{ display: "flex", fontSize: 34, color: "#bccb62", marginTop: 20 }}>{`Medical laboratory in ${siteConfig.area}, Lagos`}</div>
      </div>
    </div>, size);
}
