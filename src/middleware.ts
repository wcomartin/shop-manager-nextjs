import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authClient } from "./app/lib/auth-client";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow access to signin, signup, and API routes
  if (pathname.startsWith("/signin") || pathname.startsWith("/signup") || pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  try {
    const session = await authClient.getSession();

    console.log("Middleware session:", session);

    if (!session.data?.user) {
      // Redirect unauthenticated users to the signin page
      return NextResponse.redirect(new URL("/signin", request.url));
    }
  } catch (error) {
    console.error("Error in middleware checking authentication:", error);
    // In case of an error, redirect to signin as a fallback
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     *
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - any files in the public folder (e.g. /public/images)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js)).*)",
  ],
};
