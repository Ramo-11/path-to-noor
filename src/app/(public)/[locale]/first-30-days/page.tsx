import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FirstDaysChecklist } from "@/components/first-days/FirstDaysChecklist";
import type { FirstDaysLessons } from "@/components/first-days/types";
import { routing } from "@/i18n/routing";
import { FIRST_DAYS_HREF, FIRST_DAYS_ITEMS } from "@/lib/first-days";
import { getLessonOutlines } from "@/lib/learning";
import { pageAlternates } from "@/lib/page-alternates";
import { localized } from "@/lib/stages";

export const revalidate = 300;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "firstDays" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: pageAlternates(locale, FIRST_DAYS_HREF),
  };
}

async function loadLessons(locale: string): Promise<FirstDaysLessons | null> {
  try {
    const outlines = await getLessonOutlines(
      FIRST_DAYS_ITEMS.flatMap((item) => item.lessons),
      { isGuest: true }
    );
    return Object.fromEntries(
      outlines.map((lesson) => [
        lesson.slug,
        { id: lesson.id, title: localized(lesson.title, locale), minutes: lesson.estimatedMinutes },
      ])
    );
  } catch (error) {
    console.error("[first-30-days] Failed to load lessons:", error);
    return null;
  }
}

export default async function FirstDaysPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const lessons = await loadLessons(locale);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
      <FirstDaysChecklist lessons={lessons} />
    </div>
  );
}
