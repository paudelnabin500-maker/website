import { NextResponse } from "next/server";
import { sameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse("Forbidden", { status: 403 });
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set("admin", "", { path: "/", maxAge: 0 });
  return res;
}
