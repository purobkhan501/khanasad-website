import { cn } from "@/lib/utils";

export function Seal({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9", className)}
    >
      <circle cx="24" cy="24" r="22" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="24" cy="24" r="18" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.75" />
      <path
        d="M24 10c6.2 5.8 8.6 11.2 8.6 16.3 0 6.1-4.2 10.2-8.6 12.3-4.4-2.1-8.6-6.2-8.6-12.3C15.4 21.2 17.8 15.8 24 10Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path d="M24 16v17" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
      <circle cx="24" cy="23" r="2.6" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
    </svg>
  );
}
