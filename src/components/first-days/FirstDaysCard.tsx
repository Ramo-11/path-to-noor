"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/primer/Button";
import { FIRST_DAYS_HREF, FIRST_DAYS_ITEMS } from "@/lib/first-days";
import { useFirstDays } from "./use-first-days";

export function FirstDaysCard({ headingId, className = "" }: { headingId: string; className?: string }) {
  const t = useTranslations("firstDays");
  const { done } = useFirstDays();
  const started = done.length > 0;

  return (
    <section
      aria-labelledby={headingId}
      className={`card flex flex-col items-start gap-5 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 ${className}`}
    >
      <div className="max-w-[52ch]">
        <h2 id={headingId} className="text-heading font-semibold text-balance">
          {t("card.title")}
        </h2>
        <p className="mt-1.5 text-ink-2 text-pretty">
          {started ? t("progress", { done: done.length, total: FIRST_DAYS_ITEMS.length }) : t("card.body")}
        </p>
      </div>
      <Button href={FIRST_DAYS_HREF} variant="secondary" className="shrink-0">
        {started ? t("card.continue") : t("card.action")}
      </Button>
    </section>
  );
}
