import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

const PUBLIC = ["/", "/entrar", "/criar-conta", "/sair"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (PUBLIC.includes(pathname)) {
    // Quem já está logado não precisa ver login/cadastro.
    if (session && (pathname === "/entrar" || pathname === "/criar-conta" || pathname === "/")) {
      return NextResponse.redirect(new URL("/hoje", req.url));
    }
    return NextResponse.next();
  }

  if (!session) return NextResponse.redirect(new URL("/entrar", req.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|icon|manifest).*)"],
};
