import { redirect } from "next/navigation";

/** Small helpers for reading FormData in server actions. */
export const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
export const opt = (fd: FormData, key: string) => str(fd, key) || null;
export const int = (fd: FormData, key: string) => {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : 0;
};
/** Form dates and times are entered in Indian Standard Time. */
export const date = (fd: FormData, key: string) => {
  const v = str(fd, key);
  if (!v) return null;
  const d = new Date(v.length <= 10 ? `${v}T00:00:00+05:30` : `${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
};
export const isHttpUrl = (v: string | null) => !v || /^https?:\/\//i.test(v);

/** Redirects back to a page with an ?ok= or ?error= message for the Flash banner. */
export function back(path: string, kind: "error" | "ok", message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(message)}`);
}
