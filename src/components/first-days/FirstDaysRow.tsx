"use client";

import { ArrowRight, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { FirstDaysItem } from "@/lib/first-days";
import type { FirstDaysLessons } from "./types";

interface FirstDaysRowProps {
  item: FirstDaysItem;
  day?: number;
  ticked: boolean;
  disabled: boolean;
  lessons: FirstDaysLessons | null;
  completedLessonIds: string[];
  onToggle: (id: string, done: boolean) => void;
}

const LINK =
  "group -mx-2 inline-flex min-h-11 items-center gap-2 rounded-xl px-2 py-1.5 text-[0.9375rem] font-medium text-primary transition-colors duration-150 hover:bg-primary-tint";

export function FirstDaysRow({
  item,
  day,
  ticked,
  disabled,
  lessons,
  completedLessonIds,
  onToggle,
}: FirstDaysRowProps) {
  const t = useTranslations("firstDays");
  const tLearning = useTranslations("learning");
  const arrow = (
    <ArrowRight
      aria-hidden="true"
      strokeWidth={2}
      className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
    />
  );

  return (
    <li>
      <label
        className={`flex min-h-14 items-start gap-4 px-5 pt-4 sm:px-6 ${disabled ? "" : "cursor-pointer"}`}
      >
        <input
          type="checkbox"
          checked={ticked}
          disabled={disabled}
          onChange={(event) => onToggle(item.id, event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={`grid size-8 shrink-0 place-items-center rounded-full border text-sm font-semibold tabular transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
            ticked
              ? "border-stage2 bg-stage2 text-on-stage2"
              : day
                ? "border-primary-tint bg-primary-tint text-primary"
                : "border-rule-strong bg-surface"
          }`}
        >
          {ticked ? <Check strokeWidth={2.5} className="size-4" /> : day}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg leading-8 font-semibold text-ink text-pretty">
            {day ? <span className="sr-only">{t("day", { day })}: </span> : null}
            {t(`items.${item.id}.title`)}
          </span>
          <span className="block text-ink-2 text-pretty">{t(`items.${item.id}.line`)}</span>
        </span>
      </label>
      <div className="flex flex-col items-start ps-17 pe-5 pt-1 pb-3 sm:ps-18 sm:pe-6">
        {item.lessons.map((slug) => {
          const lesson = lessons?.[slug];
          if (lessons && !lesson) return null;
          return (
            <Link key={slug} href={`/learn/${slug}`} className={LINK}>
              <span className="min-w-0">
                {lesson ? lesson.title : t("openLesson")}
                {lesson ? (
                  <span className="ms-2 text-meta font-medium whitespace-nowrap text-ink-3">
                    {completedLessonIds.includes(lesson.id)
                      ? t("lessonFinished")
                      : tLearning("minutes", { count: lesson.minutes })}
                  </span>
                ) : null}
              </span>
              {arrow}
            </Link>
          );
        })}
        {item.href ? (
          <Link href={item.href} className={LINK}>
            {t(`items.${item.id}.action`)}
            {arrow}
          </Link>
        ) : null}
      </div>
    </li>
  );
}
