import { NextResponse, type NextRequest } from "next/server";
import { homeFor, readToken, SESSION_COOKIE } from "@/lib/token";

const GUEST_ONLY = ["/login", "/register"];
const MEMBER_ONLY = ["/dashboard", "/my-posts", "/posts/new", "/rents", "/chats"];
const LOGGED_IN = ["/profile"];

const isUnder = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = readToken(request.cookies.get(SESSION_COOKIE)?.value);
  const role = session?.roles[0];

  const isAdminPage = isUnder(pathname, "/admin");
  const isMemberPage =
    MEMBER_ONLY.some((base) => isUnder(pathname, base)) || /^\/posts\/[^/]+\/edit$/.test(pathname);

  const needsLogin = isAdminPage || isMemberPage || LOGGED_IN.includes(pathname);

  if (!role) {
    if (!needsLogin) return NextResponse.next();
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  const wrongPage =
    GUEST_ONLY.includes(pathname) ||
    (isAdminPage && role !== "ADMIN") ||
    (isMemberPage && role === "ADMIN");

  return wrongPage
    ? NextResponse.redirect(new URL(homeFor(role), request.url))
    : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|uploads|icon.svg).*)"],
};
