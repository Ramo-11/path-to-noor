"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/primer/Button";
import { FormErrorDialog, type FormIssue } from "@/components/primer/FormErrorDialog";
import { Honeypot, useFormStart } from "@/components/auth/BotFields";
import { Turnstile, turnstileEnabled } from "@/components/auth/Turnstile";
import type { HelpKind } from "@/lib/help-request-types";

const MAX_AGE_MS = 23 * 60 * 60 * 1000;

const ERROR_KEYS: Record<string, "errorRateLimit" | "errorVerification" | "errorClosed" | "errorInvalid"> = {
  rate_limit: "errorRateLimit",
  verification_failed: "errorVerification",
  closed: "errorClosed",
  invalid_input: "errorInvalid",
};

interface HelpFormProps {
  kind: HelpKind | "";
  fields: Record<string, unknown>;
  issues: FormIssue[];
  submitLabel: string;
  successBody: string;
  children: (errorFor: (field: string) => string | undefined) => React.ReactNode;
}

export function HelpForm({ kind, fields, issues, submitLabel, successBody, children }: HelpFormProps) {
  const t = useTranslations("requests");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const submissionId = useRef("");
  const startedAt = useFormStart();

  const [website, setWebsite] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [reported, setReported] = useState<string[]>([]);
  const [dialog, setDialog] = useState<{ issues: FormIssue[]; message: string }>({ issues: [], message: "" });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const errorFor = (field: string) =>
    reported.includes(field) ? issues.find((issue) => issue.field === field)?.message : undefined;

  function reveal(field: string | null) {
    setDialog({ issues: [], message: "" });
    if (!field) return;
    const host = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    const control = host?.matches("input, textarea") ? host : host?.querySelector<HTMLElement>("input");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    host?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    control?.focus({ preventScroll: true });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setReported(issues.map((issue) => issue.field));
    if (issues.length > 0) {
      setDialog({ issues, message: "" });
      return;
    }

    submissionId.current ||= crypto.randomUUID();
    setSending(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          kind,
          locale,
          submissionId: submissionId.current,
          website,
          formStartedAt: Math.max(startedAt.read(), Date.now() - MAX_AGE_MS),
          turnstileToken: token,
        }),
      });
      if (res.ok) {
        setDone(true);
        return;
      }
      const code = (await res.json().catch(() => null))?.error as string | undefined;
      setResetKey((n) => n + 1);
      setDialog({ issues: [], message: t(ERROR_KEYS[code ?? ""] ?? "errorServer") });
    } catch {
      setResetKey((n) => n + 1);
      setDialog({ issues: [], message: t("errorServer") });
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="card flex flex-col gap-3 p-6 sm:p-8">
        <h2 ref={doneRef} tabIndex={-1} className="text-heading font-semibold outline-none">
          {t("successTitle")}
        </h2>
        <p className="max-w-[48ch] text-ink-2">{successBody}</p>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8">
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <Honeypot value={website} onChange={setWebsite} />
        {children(errorFor)}
        <Turnstile action="help-request" onToken={setToken} resetKey={resetKey} />
        <div className="flex flex-col items-start gap-3">
          <Button type="submit" size="lg" loading={sending} disabled={sending || (turnstileEnabled && !token)}>
            {submitLabel}
          </Button>
          <p className="text-meta text-ink-3">
            {t(kind === "mentor" ? "privacyNoteMentor" : "privacyNote")}{" "}
            <Link href="/privacy" className="font-medium text-primary underline underline-offset-2">
              {t("privacyLink")}
            </Link>
          </p>
        </div>
      </form>
      <FormErrorDialog issues={dialog.issues} message={dialog.message} onClose={reveal} />
    </div>
  );
}
