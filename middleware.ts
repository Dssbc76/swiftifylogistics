import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const AUTH_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "ADMIN_SESSION"

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  // Protect dashboard routes
  if (pathname.startsWith("/dashboard")) {
    const hasSession = request.cookies.get(AUTH_COOKIE_NAME)?.value === "1"
    if (!hasSession) {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      // Preserve an optional return URL
      url.searchParams.set("from", pathname)
      return NextResponse.redirect(url)
    }
  }
  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
