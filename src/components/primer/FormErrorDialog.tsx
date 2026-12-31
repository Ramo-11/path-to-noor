"use client";

import { useEffect, useId, useRef } from "react";
import { useTranslations } from "next-intl";
import { Button } from "./Button";

export interface FormIssue {
  field: string;
  label: string;
  message: string;
}

interface FormErrorDialogProps {
  issues: FormIssue[];
  message: string;
  onClose: (field: string | null) => void;
}

export function FormErrorDialog({ issues, message, onClose }: FormErrorDialogProps) {
  const t = useTranslations("requests.dialog");
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const picked = useRef<string | null>(null);
  const open = issues.length > 0 || message !== "";

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      picked.current = null;
      dialog.showModal();
    }
  }, [open]);

  function close(field: string | null) {
    picked.current = field;
    ref.current?.close();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={() => onClose(picked.current ?? issues[0]?.field ?? null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) close(null);
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] max-w-none rounded-[var(--radius-cell)] border border-rule bg-surface p-0 text-ink shadow-lift backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <h2 id={titleId} className="text-heading font-semibold">
          {t("title")}
        </h2>
        <p className="text-ink-2">{message || t("lead")}</p>
        {issues.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {issues.map((issue) => (
              <li key={issue.field}>
                <button
                  type="button"
                  onClick={() => close(issue.field)}
                  className="w-full rounded-[var(--radius-control)] border border-rule px-4 py-3 text-start transition-colors hover:bg-wash"
                >
                  <span className="block font-medium">{issue.label}</span>
                  <span className="block text-[0.9375rem] text-ink-2">{issue.message}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-2">
          <Button onClick={() => close(null)}>{issues.length > 0 ? t("goToFirst") : t("ok")}</Button>
        </div>
      </div>
    </dialog>
  );
}
