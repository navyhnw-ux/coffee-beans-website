import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, note } = body ?? {};

    if (!email && !phone) {
      return NextResponse.json(
        { error: "请至少填写邮箱或手机其中一项" },
        { status: 400 }
      );
    }

    await prisma.subscription.create({
      data: {
        name: name ? String(name).slice(0, 100) : null,
        email: email ? String(email).slice(0, 200) : null,
        phone: phone ? String(phone).slice(0, 50) : null,
        note: note ? String(note).slice(0, 500) : null,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "提交失败，请稍后再试" }, { status: 500 });
  }
}

