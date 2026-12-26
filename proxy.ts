import { getSessionCookie } from "better-auth/cookies"
import { NextResponse, type NextRequest } from "next/server"

/**
 * Optimistic route guard (Next 16 `proxy`, formerly middleware).
 *
 * It only checks that a session cookie exists, so signed-out visitors are
 * sent to /login without rendering anything. It does NOT validate the
 * session or the role: that happens on the server in lib/dal.ts, called by
 * every protected layout and page, and again by the Express API.
 */

// Read by lib/dal.ts (kept in sync by hand: proxy shouldn't share modules).
const PATHNAME_HEADER = "x-bechedaw-pathname"

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const destination = `${pathname}${search}`

  if (!getSessionCookie(request)) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", destination)
    return NextResponse.redirect(loginUrl)
  }

  // Layouts can't read the URL, so pass it on for the server-side guard's
  // "log in and come back here" redirect.
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(PATHNAME_HEADER, destination)
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/payment/:path*"],
}
