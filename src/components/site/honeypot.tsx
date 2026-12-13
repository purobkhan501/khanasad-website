import { cn } from "@/lib/utils";

export function Honeypot({ className }: { className?: string }) {
  return (
    <div className={cn("absolute left-[-9999px] top-auto h-px w-px overflow-hidden", className)} aria-hidden="true">
      <label htmlFor="website">Leave this field empty</label>
      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
