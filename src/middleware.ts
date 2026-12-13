import { NextResponse, type NextRequest } from "next/server";

const LOCALE_PREFIX = /^\/(bn|en)(\/|$)/;
const FILE_REQUEST = /\.[^/]+$/;

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/bn", request.url));
  }

  if (pathname.startsWith("/admin")) {
    const isLogin = pathname === "/admin/login";
    if (!isLogin && !request.cookies.has("asad_session")) {
      const login = new URL("/admin/login", request.url);
      login.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/uploads/") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/rss.xml" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/favicon.svg" ||
    FILE_REQUEST.test(pathname)
  ) {
    return NextResponse.next();
  }

  if (LOCALE_PREFIX.test(pathname)) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL(`/bn${pathname}${search}`, request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
