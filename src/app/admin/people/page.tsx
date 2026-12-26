import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { formatDate } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { createStaff, updateStaff } from "../actions";

export const metadata = { title: "People" };

export default async function PeoplePage({ searchParams }: PageProps<"/admin/people">) {
  const me = await requireStaff();
  const isAdmin = me.role === "ADMIN";
  const team = await db.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF"] } },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
  });

  return (
    <>
      <PageTitle title="People" subtitle="Admins and staff who can use this panel. Staff do everything except manage team accounts." />
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Section title={`Team (${team.length})`}>
          <div className="space-y-3">
            {team.map((u) => (
              <div key={u.id} className="rounded-2xl border border-[var(--p-line)] p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff1d6] text-xs font-bold text-[#b7791f]">
                    {u.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {u.name} {u.id === me.id && <span className="text-xs font-normal text-[var(--p-muted)]">(you)</span>}
                    </p>
                    <p className="truncate text-xs text-[var(--p-muted)]">
                      {u.email} · added {formatDate(u.createdAt)}
                    </p>
                  </div>
                  <Badge value={u.role} label={u.role === "ADMIN" ? "Admin" : "Staff"} />
                  <Badge value={u.active ? "ACTIVE" : "DROPPED"} label={u.active ? "Active" : "Blocked"} />
                </div>
                {isAdmin && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs font-semibold text-[var(--p-accent)]">Manage</summary>
                    <form action={updateStaff} className="mt-3 flex flex-wrap items-end gap-3">
                      <input type="hidden" name="id" value={u.id} />
                      <div>
                        <label className="label">Role</label>
                        <select name="role" className="field" defaultValue={u.role}>
                          <option value="STAFF">Staff</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      </div>
                      <div>
                        <label className="label">New password</label>
                        <input name="password" className="field font-mono" placeholder="Leave blank to keep" minLength={8} />
                      </div>
                      <label className="flex items-center gap-2 pb-2.5 text-sm">
                        <input type="checkbox" name="active" defaultChecked={u.active} className="accent-[#d32118]" />
                        Can log in
                      </label>
                      <Submit className="btn btn-ghost">Save</Submit>
                    </form>
                  </details>
                )}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Add team member" className="self-start">
          {isAdmin ? (
            <form action={createStaff} className="space-y-3">
              <div>
                <label className="label">Full name *</label>
                <input name="name" className="field" required />
              </div>
              <div>
                <label className="label">Login email *</label>
                <input name="email" type="email" className="field" required />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" type="tel" className="field" />
              </div>
              <div>
                <label className="label">Role</label>
                <select name="role" className="field" defaultValue="STAFF">
                  <option value="STAFF">Staff (counsellor / trainer)</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div>
                <label className="label">Password *</label>
                <input name="password" className="field font-mono" defaultValue={randomBytes(7).toString("base64url")} minLength={8} required />
                <p className="mt-1 text-xs text-[var(--p-muted)]">Note it down to share with them.</p>
              </div>
              <Submit className="btn btn-primary w-full">Add team member</Submit>
            </form>
          ) : (
            <Empty>Only an admin can add or change team accounts.</Empty>
          )}
        </Section>
      </div>
    </>
  );
}
