import { NextRequest, NextResponse } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 读取 next-auth session token cookie
  const sessionToken =
    req.cookies.get("next-auth.session-token")?.value ||
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  // 已登录用户访问登录页，重定向到首页
  if (sessionToken && pathname === "/login") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  // 未登录用户访问受保护页面，重定向到登录页
  if (!sessionToken && pathname !== "/login") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login"],
};
