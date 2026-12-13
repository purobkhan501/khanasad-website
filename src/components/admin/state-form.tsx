"use client";

import { useActionState } from "react";
import { AdminNotice } from "@/components/admin/ui";
import { ErrorList } from "@/components/admin/field";
import { initialAdminFormState, type AdminFormState } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

export function AdminStateForm({
  action,
  children,
  className,
  successMessage = "Saved.",
}: {
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  children: React.ReactNode;
  className?: string;
  successMessage?: string;
}) {
  const [state, formAction] = useActionState(action, initialAdminFormState);

  return (
    <form action={formAction} className={cn("space-y-5", className)}>
      {state.status === "error" ? (
        <AdminNotice status="error">
          <p className="font-medium">{state.message ?? "Please review the form."}</p>
          <ErrorList errors={state.errors} />
        </AdminNotice>
      ) : null}
      {state.status === "success" ? (
        <AdminNotice status="success">{state.message ?? successMessage}</AdminNotice>
      ) : null}
      {children}
    </form>
  );
}
