import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAdmin } from "@/lib/admin";
import { validateUpload } from "@/lib/file-validation";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth) return auth;
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file || !file.size)
      return NextResponse.json({ error: "请选择文件" }, { status: 400 });

    // Validate file
    const validation = await validateUpload(file);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Generate safe filename
    const ext = path.extname(file.name) || ".jpg";
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    const bytes = await file.arrayBuffer();
    const buf = Buffer.from(bytes);
    const filePath = path.join(UPLOAD_DIR, name);
    await writeFile(filePath, buf);
    const url = `/uploads/${name}`;
    return NextResponse.json({ url });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "上传失败" }, { status: 500 });
  }
}
