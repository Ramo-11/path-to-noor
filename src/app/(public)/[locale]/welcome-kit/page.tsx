import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Button } from "@/components/primer/Button";
import { PageBanner } from "@/components/primer/PageBanner";
import { KitForm } from "@/components/requests/KitForm";
import { NextSteps } from "@/components/requests/NextSteps";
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
  const t = await getTranslations({ locale, namespace: "requests.kitPage" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: pageAlternates(locale, "/welcome-kit"),
  };
}

export default async function WelcomeKitPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("requests.kitPage");
  const { kit } = await getPublicLaunchInfo();
  const note = textFor(kit.note, locale);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <PageBanner title={t("title")} lead={kit.open ? t("lead") : undefined} art="lib-quran" tone="evening" />
      {kit.open ? (
        <div className="grid gap-12 pt-10 pb-24 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          <KitForm />
          <NextSteps title={t("nextTitle")} steps={[t("next1"), t("next2")]}>
            {note ? <p className="whitespace-pre-line text-ink-2">{note}</p> : null}
          </NextSteps>
        </div>
      ) : (
        <div className="card mt-10 mb-24 flex max-w-2xl flex-col items-start gap-3 p-6 sm:p-8">
          <h2 className="text-heading font-semibold">{t("closedTitle")}</h2>
          <p className="whitespace-pre-line text-ink-2">{note || t("closedBody")}</p>
          <Button href="/contact?topic=question">{t("ask")}</Button>
        </div>
      )}
    </div>
  );
}
