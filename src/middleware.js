import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const isAdminPage = req.nextUrl.pathname.startsWith("/admin");
    const isUserPage = req.nextUrl.pathname.startsWith("/user");

    const isLoginPage = req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/admin/login";

    if (isLoginPage) {
      return NextResponse.next();
    }

    if (isAdminPage && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }

    if (isUserPage && !isAuth) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        // Allow public access to login/register and admin login
        if (
          pathname === "/login" || 
          pathname === "/register" || 
          pathname === "/admin/login" ||
          pathname === "/" ||
          pathname.startsWith("/api/auth")
        ) {
          return true;
        }
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/user/:path*"],
};
