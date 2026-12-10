import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") ?? "";
  const pathname = request.nextUrl.pathname;

  // ── Supabase auth ──────────────────────────────────────────────────────────
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protege /admin → redireciona para /login se não autenticado
  if (!user && pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Usuário logado tentando acessar /login → vai para /admin
  if (user && pathname === "/login") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  // ── Subdomain routing ──────────────────────────────────────────────────────
  const isAdmin =
    hostname.startsWith("admin.") ||
    hostname === "admin.teamntk.site";

  if (pathname.startsWith("/admin")) {
    return response;
  }

  if (isAdmin) {
    return NextResponse.rewrite(
      new URL(`/admin${pathname === "/" ? "" : pathname}`, request.url)
    );
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
