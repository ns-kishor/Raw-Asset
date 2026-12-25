"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordInput({
  id,
  name,
  autoComplete,
  placeholder,
  required = true,
  minLength,
  ariaDescribedBy,
  onValueChange,
}: {
  id: string;
  name: string;
  autoComplete: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  ariaDescribedBy?: string;
  onValueChange?: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        aria-describedby={ariaDescribedBy}
        onChange={(event) => onValueChange?.(event.target.value)}
        className="field-input pr-11"
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink/40 transition-colors hover:text-ink"
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function PasswordStrength({ value }: { value: string }) {
  if (!value) return null;
  const checks = [
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    value.length >= 12,
  ];
  const score = checks.filter(Boolean).length;
  const labels = ["Weak", "Fair", "Good", "Strong"];
  const label = labels[Math.min(3, score)];
  const widths = ["33%", "55%", "78%", "100%"];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex h-1 gap-1">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={`h-1 flex-1 rounded-full transition-colors ${index < score ? "bg-ink" : "bg-ink/10"}`}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] text-ink/45" style={{ width: widths[score] ? undefined : undefined }}>
        Password strength: <span className="font-medium text-ink/65">{label}</span>
      </p>
    </div>
  );
}
