"use client";

import { cn } from "@/lib/utils";

export function DeleteForm({
  action,
  id,
  label = "Delete",
  confirmText = "Delete this record permanently? This cannot be undone.",
  className,
  buttonClassName,
  fields,
  children,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  label?: string;
  confirmText?: string;
  className?: string;
  buttonClassName?: string;
  fields?: Record<string, string>;
  children?: React.ReactNode;
}) {
  return (
    <form
      action={action}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      {fields
        ? Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)
        : null}
      <button
        type="submit"
        aria-label={label}
        className={cn("admin-btn admin-btn-danger admin-btn-sm", buttonClassName)}
      >
        {children ?? label}
      </button>
    </form>
  );
}
