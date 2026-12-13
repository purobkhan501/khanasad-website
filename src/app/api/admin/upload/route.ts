import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getCurrentUser } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024;

type DetectedFormat = "jpeg" | "png" | "webp";

function detectFormat(buffer: Buffer): DetectedFormat | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You must sign in to upload files." }, { status: 401 });
  }

  const limiter = rateLimit(`upload:${user.id}`, 40, 10 * 60 * 1000);
  if (!limiter.ok) {
    return NextResponse.json({ error: "Too many uploads. Please wait a few minutes." }, { status: 429 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_BYTES + 512 * 1024) {
    return NextResponse.json({ error: "The file is larger than 10 MB." }, { status: 413 });
  }

  let file: FormDataEntryValue | null = null;
  try {
    const formData = await request.formData();
    file = formData.get("file");
  } catch {
    return NextResponse.json({ error: "The upload could not be read." }, { status: 400 });
  }

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "The file is larger than 10 MB." }, { status: 413 });
  }

  const source = Buffer.from(await file.arrayBuffer());
  const detected = detectFormat(source);
  if (!detected) {
    return NextResponse.json(
      { error: "Only JPEG, PNG or WebP images can be uploaded." },
      { status: 415 },
    );
  }

  const uploadRoot = path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? "./data/uploads");

  try {
    const pipeline = sharp(source, { failOn: "error" })
      .rotate()
      .resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 });

    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    if (!info.width || !info.height) {
      return NextResponse.json({ error: "The image dimensions could not be read." }, { status: 422 });
    }

    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}.webp`;
    const directory = path.join(uploadRoot, year, month);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), data);

    const url = `/uploads/${year}/${month}/${name}`;
    console.info(`[upload] ${user.email} stored ${url} (${info.width}×${info.height})`);

    return NextResponse.json({
      url,
      width: info.width,
      height: info.height,
      bytes: data.byteLength,
      format: "webp",
    });
  } catch (error) {
    console.error("[upload] image processing failed", error);
    return NextResponse.json({ error: "The image could not be processed." }, { status: 422 });
  }
}
