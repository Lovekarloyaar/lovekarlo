import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  // Reject unsolicited Server Action invocations and internal Next middleware header spoofing
  if (
    req.headers.has("next-action") ||
    req.headers.has("x-middleware-subrequest")
  ) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
