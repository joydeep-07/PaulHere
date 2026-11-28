import React from "react";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Textarea({
  id,
  label,
  error,
  helperText,
  className = "",
  rows = 4,
  ...props
}: TextareaProps) {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-[var(--text-main)]"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full px-4 py-2.5 rounded-lg border bg-[var(--bg-main)] text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 transition-colors resize-none ${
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

export default Textarea;
