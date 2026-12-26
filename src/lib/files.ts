import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/** Uploads live outside /public so they are only reachable through the access-checked /files route. */
const DIR = path.join(process.cwd(), "storage", "uploads");
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  txt: "text/plain; charset=utf-8",
  zip: "application/zip",
  dwg: "application/octet-stream",
};
/** Types a browser may display directly; everything else is sent as a download. */
const INLINE = new Set(["pdf", "jpg", "jpeg", "png"]);
const KEY = /^[a-f0-9]{32}\.([a-z0-9]{2,5})$/;

export const allowedExtensions = Object.keys(TYPES);

type UploadResult = { ok: true; fileKey: string; fileName: string; fileSize: number } | { ok: false; error: string };

export async function saveUpload(file: File): Promise<UploadResult> {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase();
  if (!TYPES[ext]) return { ok: false, error: `This file type is not allowed. Use: ${allowedExtensions.join(", ")}.` };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "File is larger than 25 MB. Share big videos as a link instead." };
  if (file.size === 0) return { ok: false, error: "The file is empty." };

  const fileKey = `${randomBytes(16).toString("hex")}.${ext}`;
  await mkdir(DIR, { recursive: true });
  await writeFile(path.join(DIR, fileKey), Buffer.from(await file.arrayBuffer()));
  return { ok: true, fileKey, fileName: file.name.slice(0, 180), fileSize: file.size };
}

export async function readUpload(fileKey: string) {
  const match = KEY.exec(fileKey);
  if (!match) return null; // never build a path from an unexpected key
  try {
    const data = await readFile(path.join(DIR, fileKey));
    const ext = match[1];
    return { data, contentType: TYPES[ext] ?? "application/octet-stream", inline: INLINE.has(ext) };
  } catch {
    return null;
  }
}

export async function deleteUpload(fileKey: string | null) {
  if (!fileKey || !KEY.test(fileKey)) return;
  await unlink(path.join(DIR, fileKey)).catch(() => {});
}

export function formatBytes(bytes: number | null | undefined) {
  if (!bytes) return "";
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
