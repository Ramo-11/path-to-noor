"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/primer/Button";
import { Notice } from "@/components/primer/Notice";
import { PageBanner } from "@/components/primer/PageBanner";
import { Link } from "@/i18n/navigation";
import {
  FIRST_DAYS_ITEMS,
  FIRST_DAYS_NEXT_HREF,
  FIRST_WEEK,
  LATER_WEEKS,
  type FirstDaysItem,
} from "@/lib/first-days";
import { FirstDaysRow } from "./FirstDaysRow";
import type { FirstDaysLessons } from "./types";
import { useFirstDays } from "./use-first-days";

const LATER_ITEMS = LATER_WEEKS.flatMap((week) => week.items);

export function FirstDaysChecklist({ lessons }: { lessons: FirstDaysLessons | null }) {
  const t = useTranslations("firstDays");
  const { done, completedLessonIds, ready, signedIn, saveFailed, toggle } = useFirstDays();

  const firstWeekDone = FIRST_WEEK.filter((item) => done.includes(item.id)).length;
  const laterDone = LATER_ITEMS.filter((item) => done.includes(item.id)).length;
  const next = FIRST_DAYS_ITEMS.find((item) => !done.includes(item.id));
  const nextLesson = next?.lessons.find((slug) => !lessons || lessons[slug]);
  const nextHref = nextLesson ? `/learn/${nextLesson}` : (next?.href ?? FIRST_DAYS_NEXT_HREF);
  const started = done.length > 0;

  const row = (item: FirstDaysItem, day?: number) => (
    <FirstDaysRow
      key={item.id}
      item={item}
      day={day}
      ticked={done.includes(item.id)}
      disabled={!ready}
      lessons={lessons}
      completedLessonIds={completedLessonIds}
      onToggle={toggle}
    />
  );

  return (
    <>
      <PageBanner title={t("title")} lead={t("lead")} art="sprout" tone="dawn">
        <Button href={nextHref} size="lg">
          {!next ? t("allDoneAction") : started ? t("continue") : t("start")}
        </Button>
      </PageBanner>

      <p className="mt-8 max-w-[60ch] text-lg text-ink-2 text-pretty sm:mt-10">{t("prayNow")}</p>

      <div aria-live="polite" className="empty:hidden">
        {saveFailed ? (
          <div className="mt-6">
            <Notice tone="error">
              <p>{t("saveFailed")}</p>
            </Notice>
          </div>
        ) : null}
      </div>

      <section aria-labelledby="first-7-days" className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <h2 id="first-7-days" className="text-heading font-semibold text-balance">
              {t("week1.title")}
            </h2>
            <p className="mt-2 max-w-[48ch] text-ink-2 text-pretty">{t("week1.lead")}</p>
            <p aria-live="polite" className="mt-3 text-meta text-ink-3 tabular">
              {t("progress", { done: firstWeekDone, total: FIRST_WEEK.length })}
            </p>
          </div>
        </div>
        <ol className="card divide-y divide-rule overflow-hidden lg:col-span-8">
          {FIRST_WEEK.map((item, index) => row(item, index + 1))}
        </ol>
      </section>

      <section aria-labelledby="first-30-days" className="mt-14 sm:mt-20">
        <h2 id="first-30-days" className="text-heading font-semibold text-balance">
          {t("later.title")}
        </h2>
        <p className="mt-2 max-w-[60ch] text-ink-2 text-pretty">{t("later.lead")}</p>
        <p aria-live="polite" className="mt-3 text-meta text-ink-3 tabular">
          {t("progress", { done: laterDone, total: LATER_ITEMS.length })}
        </p>
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
          {LATER_WEEKS.map((week) => (
            <section key={week.id} aria-labelledby={week.id} className="card overflow-hidden">
              <h3 id={week.id} className="border-b border-rule bg-stage2-tint px-5 py-4 font-semibold text-ink sm:px-6">
                {t(`${week.id}.title`)}
                <span className="mt-0.5 block text-meta font-medium text-ink-2">{t(`${week.id}.days`)}</span>
              </h3>
              <ul className="divide-y divide-rule">{week.items.map((item) => row(item))}</ul>
            </section>
          ))}
        </div>
      </section>

      {ready && !signedIn ? (
        <p className="mt-10 text-ink-2 text-pretty">
          {t.rich("guest", {
            link: (chunks) => (
              <Link
                href="/register"
                className="font-medium text-ink underline decoration-rule-strong transition-colors duration-150 hover:decoration-ink"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      ) : null}
    </>
  );
}
