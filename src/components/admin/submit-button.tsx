"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export function AdminSubmitButton({
  children,
  pendingLabel = "Saving…",
  className,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn("admin-btn", className)}>
      {pending ? pendingLabel : children}
    </button>
  );
}
