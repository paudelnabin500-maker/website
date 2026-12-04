import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { deliverOrder } from "@/lib/deliver";
import { sameOrigin } from "@/lib/security";
export const maxDuration = 30;

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!sameOrigin(req)) return new NextResponse("Forbidden", { status: 403 });
  if (!isAdmin()) return new NextResponse("Unauthorized", { status: 401 });

  const action = String((await req.formData()).get("action"));
  if (action === "approve" || action === "retry") {
    await deliverOrder(params.id);
  } else if (action === "reject") {
    await db.order.updateMany({ where: { id: params.id, status: "PENDING" }, data: { status: "REJECTED" } });
  } else if (action === "reset") {
    // Order stuck in PROCESSING (e.g. function timed out): mark FAILED so it can be retried.
    await db.order.updateMany({ where: { id: params.id, status: "PROCESSING" }, data: { status: "FAILED" } });
  }
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
