"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/primer/Button";
import { Illustration } from "@/components/primer/Illustration";
import { FIRST_DAYS_HREF, FIRST_DAYS_ITEMS } from "@/lib/first-days";
import { useFirstDays } from "@/components/first-days/use-first-days";
import { HomeSection } from "./HomeSection";
import { LearnerRegion } from "./LearnerRegion";

function FirstDaysPanel() {
  const t = useTranslations("firstDays");
  const { done } = useFirstDays();
  const started = done.length > 0;

  return (
    <HomeSection labelledBy="home-first-days">
      <div className="grid overflow-hidden rounded-[var(--radius-panel)] bg-stage1-tint md:grid-cols-2">
        <div className="flex flex-col items-start justify-center px-6 py-10 sm:px-12 sm:py-14">
          <h2 id="home-first-days" className="text-title font-semibold text-balance">
            {t("home.title")}
          </h2>
          <p className="mt-3 max-w-[40ch] text-lg text-ink-2 text-pretty">{t("home.lead")}</p>
          {started ? (
            <p className="mt-3 text-meta text-ink-2 tabular">
              {t("progress", { done: done.length, total: FIRST_DAYS_ITEMS.length })}
            </p>
          ) : null}
          <Button href={FIRST_DAYS_HREF} variant="secondary" className="mt-7">
            {started ? t("card.continue") : t("card.action")}
          </Button>
        </div>
        <div className="px-3 pb-3 md:py-3 md:ps-0">
          <div className="aspect-[4/3] overflow-hidden rounded-[calc(var(--radius-panel)-0.5rem)] md:aspect-auto md:h-full md:min-h-[20rem]">
            <Illustration name="sprout" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
        </div>
      </div>
    </HomeSection>
  );
}

export function HomeFirstDays() {
  return (
    <LearnerRegion member={(me) => (me.track === "curious" || me.track === "muslim" ? null : <FirstDaysPanel />)}>
      <FirstDaysPanel />
    </LearnerRegion>
  );
}
