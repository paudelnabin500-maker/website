import { NextResponse } from "next/server";
import { makeSession, secretsOk } from "@/lib/auth";
import { clientId, limited, safeEqual, sameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  const to = (q: string) => NextResponse.redirect(new URL(`/admin${q}`, req.url), 303);
  if (!sameOrigin(req)) return new NextResponse("Forbidden", { status: 403 });
  if (!secretsOk()) return to("?error=config");
  if (await limited("login", clientId(req), 8, 900)) return to("?error=limit");

  const pw = String((await req.formData()).get("password") ?? "");
  if (!safeEqual(pw, process.env.ADMIN_PASSWORD!)) return to("?error=1");

  const res = to("");
  res.cookies.set("admin", makeSession(), {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "strict", path: "/", maxAge: 4 * 60 * 60,
  });
  return res;
}
