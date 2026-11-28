import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  id,
  label,
  error,
  helperText,
  className = "",
  ...props
}: InputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--text-main)]"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-4 py-2.5 rounded-lg border bg-[var(--bg-main)] text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 transition-colors ${
          error
            ? "border-[var(--google-red)] focus:ring-[var(--google-red)]"
            : "border-[var(--border-light)] focus:ring-[var(--accent-primary)]"
        } ${className}`.trim()}
        {...props}
      />
      {error && <p className="text-xs text-[var(--google-red)] font-medium">{error}</p>}
      {!error && helperText && <p className="text-xs text-[var(--text-secondary)]">{helperText}</p>}
    </div>
  );
}

export default Input;
