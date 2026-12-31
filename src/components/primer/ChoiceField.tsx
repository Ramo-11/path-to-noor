"use client";

import { useId } from "react";

interface ChoiceFieldProps<T extends string> {
  label: string;
  name: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  selected: readonly T[];
  onToggle: (value: T) => void;
  multiple?: boolean;
  hint?: string;
  error?: string;
}

export function ChoiceField<T extends string>({
  label,
  name,
  options,
  selected,
  onToggle,
  multiple = false,
  hint,
  error,
}: ChoiceFieldProps<T>) {
  const noteId = useId();
  const note = error || hint;

  return (
    <fieldset data-field={name} aria-describedby={note ? noteId : undefined}>
      <legend className="mb-2 text-[0.9375rem] font-medium text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[var(--radius-control)] border bg-surface px-4 py-2 text-ink transition-colors hover:bg-wash has-checked:border-primary has-checked:bg-primary-tint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
              error ? "border-danger" : "border-rule-strong"
            }`}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              aria-invalid={error ? true : undefined}
              className="size-5 shrink-0 accent-[var(--primary)] focus-visible:outline-none"
              checked={selected.includes(option.value)}
              onChange={() => onToggle(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {note ? (
        <p id={noteId} className={`mt-1.5 text-meta ${error ? "text-danger" : "text-ink-3"}`}>
          {note}
        </p>
      ) : null}
    </fieldset>
  );
}
