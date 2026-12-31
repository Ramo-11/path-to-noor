import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Button } from "@/components/primer/Button";
import { PageBanner } from "@/components/primer/PageBanner";
import { ClassTime } from "@/components/requests/ClassTime";
import { classHours } from "@/lib/class-time";
import { getPublicLaunchInfo } from "@/lib/launch-info";
import { textFor } from "@/lib/launch-info-types";
import { pageAlternates } from "@/lib/page-alternates";

export const revalidate = 300;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sundayClass" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: pageAlternates(locale, "/sunday-class"),
  };
}

export default async function SundayClassPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sundayClass");
  const { sundayClass: info } = await getPublicLaunchInfo();
  const note = textFor(info.note, locale);
  const scheduled = info.startTime !== "";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <PageBanner title={t("title")} lead={t("lead")} art="sprout" tone="dawn" />
      <div className="card mt-10 mb-24 flex max-w-2xl flex-col items-start gap-6 p-6 sm:p-8">
        {scheduled ? (
          <div>
            <h2 className="text-heading font-semibold">{t("everySunday")}</h2>
            <p className="mt-1 text-lg">{t("hours", classHours(info, locale))}</p>
            <ClassTime
              startTime={info.startTime}
              durationMinutes={info.durationMinutes}
              timeZone={info.timeZone}
            />
          </div>
        ) : (
          <div>
            <h2 className="text-heading font-semibold">{t("notPostedTitle")}</h2>
            <p className="mt-1 text-ink-2">{t("notPostedBody")}</p>
          </div>
        )}
        {scheduled && info.place ? (
          <div>
            <h3 className="font-semibold">{t("where")}</h3>
            <p className="text-ink-2">{info.place}</p>
          </div>
        ) : null}
        {note ? <p className="whitespace-pre-line text-ink-2">{note}</p> : null}
        {scheduled && info.joinUrl ? (
          <Button href={info.joinUrl} external size="lg">
            {t("join")}
          </Button>
        ) : (
          <Button href="/contact?topic=question" size="lg">
            {t("ask")}
          </Button>
        )}
      </div>
    </div>
  );
}
