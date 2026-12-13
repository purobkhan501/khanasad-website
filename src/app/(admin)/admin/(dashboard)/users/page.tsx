import type { Metadata } from "next";
import { KeyRound, ShieldCheck, UserPlus, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminUsers } from "@/lib/admin/queries";
import { formatShortDate } from "@/lib/utils";
import { AdminPageHeader, AdminNotice, StatusBadge } from "@/components/admin/ui";
import { AdminStateForm } from "@/components/admin/state-form";
import { AdminSubmitButton } from "@/components/admin/submit-button";
import { Field } from "@/components/admin/field";
import { DeleteForm } from "@/components/admin/delete-form";
import { createUser, updateUserRole, resetUserPassword, deleteUser } from "@/actions/admin-moderation";

export const metadata: Metadata = { title: "Users & roles" };
export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const ERROR_MESSAGES: Record<string, string> = {
  self: "You cannot delete the account you are signed in with.",
  "last-admin": "The archive must keep at least one administrator.",
  invalid: "The request was invalid.",
  missing: "That account no longer exists.",
};

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const users = await getAdminUsers();
  const errorKey = typeof query.error === "string" ? query.error : "";

  return (
    <>
      <AdminPageHeader
        eyebrow="System"
        title="Users & roles"
        description="Administrators can manage accounts and roles. Editors can write and moderate, but cannot create users or change roles."
        actions={<Users className="h-5 w-5 text-[#a39a89]" strokeWidth={1.5} />}
      />

      {query.created ? <AdminNotice status="success">The editor account was created.</AdminNotice> : null}
      {query.updated ? <AdminNotice status="success">The role was updated.</AdminNotice> : null}
      {query.password ? <AdminNotice status="success">The password was reset. Share it with the editor through a secure channel.</AdminNotice> : null}
      {query.deleted ? <AdminNotice status="success">The account was deleted.</AdminNotice> : null}
      {errorKey ? <AdminNotice status="error">{ERROR_MESSAGES[errorKey] ?? "That action could not be completed."}</AdminNotice> : null}

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="admin-card xl:col-span-7">
          <div className="admin-card-header">
            <div>
              <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                Access
              </p>
              <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Accounts</h2>
            </div>
            <span className="font-ui text-[0.64rem] text-[#8a8170]">{users.length} total</span>
          </div>

          <ul className="divide-y divide-[#e7dece]">
            {users.map((user) => (
              <li key={user.id} className="px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-ui text-[0.84rem] font-medium text-[#1b1a16]">
                      {user.name}
                      {user.id === actor.id ? (
                        <span className="ml-2 font-ui text-[0.58rem] font-normal uppercase tracking-[0.1em] text-[#8a8170]">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 break-all font-ui text-[0.68rem] text-[#8a8170]">{user.email}</p>
                    <p className="mt-1 font-ui text-[0.6rem] text-[#a39a89]">
                      Joined {formatShortDate(user.createdAt, "en")}
                    </p>
                  </div>
                  <StatusBadge status={user.role} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e7dece] pt-3">
                  <form action={updateUserRole} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={user.id} />
                    <select
                      name="role"
                      defaultValue={user.role}
                      aria-label={`Role for ${user.name}`}
                      className="admin-select w-auto min-w-[7.5rem] py-1.5 text-[0.72rem]"
                    >
                      <option value="EDITOR">Editor</option>
                      <option value="ADMIN">Administrator</option>
                    </select>
                    <button type="submit" className="admin-btn admin-btn-secondary admin-btn-sm">
                      Update role
                    </button>
                  </form>

                  <details className="relative">
                    <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 border border-[#cfc2ad] px-2.5 py-1.5 font-ui text-[0.65rem] text-[#5c5548] transition-colors hover:border-[#1b1a16]">
                      <KeyRound className="h-3 w-3" /> Reset password
                    </summary>
                    <div className="mt-2 border border-[#d8ccb9] bg-[#fbf8f1] p-3">
                      <AdminStateForm action={resetUserPassword} className="space-y-2">
                        <input type="hidden" name="id" value={user.id} />
                        <Field label="New password" htmlFor={`password-${user.id}`} hint="At least 10 characters. Replaces the current password immediately.">
                          <input
                            id={`password-${user.id}`}
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            className="admin-input"
                          />
                        </Field>
                        <AdminSubmitButton className="admin-btn-sm" pendingLabel="Resetting…">
                          Set new password
                        </AdminSubmitButton>
                      </AdminStateForm>
                    </div>
                  </details>

                  <div className="ml-auto">
                    {user.id === actor.id ? (
                      <span className="inline-flex items-center gap-1.5 font-ui text-[0.62rem] text-[#a39a89]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Current session
                      </span>
                    ) : (
                      <DeleteForm
                        action={deleteUser}
                        id={user.id}
                        label="Delete account"
                        confirmText={`Delete the account for ${user.email}? Their sessions end immediately.`}
                      />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="xl:col-span-5">
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <p className="font-ui text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-[#8a8170]">
                  Invite
                </p>
                <h2 className="mt-1 font-heading text-[1.3rem] text-[#1b1a16]">Create an editor</h2>
              </div>
              <UserPlus className="h-4 w-4 text-[#a39a89]" strokeWidth={1.5} />
            </div>
            <div className="p-4 sm:p-5">
              <AdminStateForm action={createUser} className="space-y-4">
                <Field label="Name" htmlFor="new-user-name">
                  <input id="new-user-name" name="name" className="admin-input" />
                </Field>
                <Field label="Email address" htmlFor="new-user-email">
                  <input id="new-user-email" name="email" type="email" autoComplete="off" className="admin-input" />
                </Field>
                <Field label="Initial password" htmlFor="new-user-password" hint="At least 10 characters. Share it securely; the editor can keep using it or reset it later.">
                  <input
                    id="new-user-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    className="admin-input"
                  />
                </Field>
                <Field label="Role" htmlFor="new-user-role">
                  <select id="new-user-role" name="role" className="admin-select">
                    <option value="EDITOR">Editor</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </Field>
                <AdminSubmitButton pendingLabel="Creating account…">
                  <UserPlus className="h-4 w-4" /> Create account
                </AdminSubmitButton>
              </AdminStateForm>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 border border-[#d8ccb9] bg-[#f7f2e7] p-4">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8a8170]" strokeWidth={1.5} />
            <p className="font-ui text-[0.66rem] leading-relaxed text-[#6d6658]">
              Use one account per person. There is no password-reset email in this deployment; an administrator must
              set a new password here and pass it on securely.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
