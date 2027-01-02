import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({ admin: session ? { email: session.email } : null }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
