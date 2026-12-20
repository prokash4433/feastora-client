"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { authInputClass, FormField } from "@/components/auth/FormField";
import { cn } from "@/lib/utils";

/** Password field with a visibility toggle (login + register). */
interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "new-password" | "current-password";
  placeholder?: string;
  error?: string;
  hint?: React.ReactNode;
  required?: boolean;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  autoComplete,
  placeholder = "••••••••",
  error,
  hint,
  required = true,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField id={id} label={label} icon={Lock} error={error} hint={hint}>
      <input
        id={id}
        name={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? true : undefined}
        className={cn(authInputClass, "pr-11")}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-neutral-500 transition-colors hover:text-red-500 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </FormField>
  );
}
