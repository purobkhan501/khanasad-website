import { cn } from "@/lib/utils";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
  labelClassName,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={cn("admin-label", labelClassName)}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 font-ui text-[0.62rem] leading-relaxed text-[#8a8170]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="mt-1.5 font-ui text-[0.64rem] font-medium text-[#6e2b2f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckboxField({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 border border-[#e3d9c8] bg-[#fffdf8] px-3.5 py-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#55604a]"
      />
      <span>
        <span className="block font-ui text-[0.78rem] font-medium text-[#1b1a16]">{label}</span>
        {hint ? <span className="mt-0.5 block font-ui text-[0.64rem] leading-relaxed text-[#8a8170]">{hint}</span> : null}
      </span>
    </label>
  );
}

export function ErrorList({ errors }: { errors?: Record<string, string> }) {
  if (!errors || !Object.keys(errors).length) return null;
  return (
    <ul className="mt-2 list-inside list-disc space-y-1 font-ui text-[0.74rem]">
      {Object.entries(errors).map(([key, value]) => (
        <li key={key}>{value}</li>
      ))}
    </ul>
  );
}
