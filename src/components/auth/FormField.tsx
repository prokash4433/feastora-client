import type { LucideIcon } from "lucide-react";

/** Shared input styling for every field on the auth screens. */
export const authInputClass =
  "w-full rounded-lg border border-white/10 bg-black/60 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-neutral-600 outline-none transition-colors focus:border-red-500 focus:ring-1 focus:ring-red-500 disabled:opacity-60 aria-invalid:border-red-500";

/**
 * Label + icon-prefixed input + error/hint line, exactly like the reference
 * forms (Full Name, Email, Password … each carry a leading icon).
 */
interface FormFieldProps {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold tracking-wider text-neutral-400 uppercase"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <Icon
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500"
          aria-hidden="true"
        />
        {children}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-red-400">{error}</p>
      ) : hint ? (
        <div className="mt-1.5 text-xs text-neutral-500">{hint}</div>
      ) : null}
    </div>
  );
}
