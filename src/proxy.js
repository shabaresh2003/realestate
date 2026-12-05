import { NextResponse } from "next/server";
import { auth0 } from "./lib/auth0";

export async function proxy(request) {
  const url = new URL(request.url);
  if (url.pathname === "/auth/login" && url.searchParams.get("screen_hint") === "signup") {
    url.searchParams.delete("screen_hint");
    return NextResponse.redirect(url);
  }
  const authResponse = await auth0.middleware(request);
  return authResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
