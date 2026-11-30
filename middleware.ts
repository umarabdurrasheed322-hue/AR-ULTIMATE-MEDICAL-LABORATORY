import { NextResponse, type NextRequest } from "next/server";
/** First gate for /admin: no session cookie -> login. (Every page and action re-verifies the session on the server.) */
export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (p !== "/admin/login" && !req.cookies.get("ar_admin")) return NextResponse.redirect(new URL("/admin/login", req.url));
  const res = NextResponse.next(); res.headers.set("Cache-Control", "no-store"); res.headers.set("X-Robots-Tag", "noindex, nofollow"); return res;
}
export const config = { matcher: ["/admin/:path*"] };
