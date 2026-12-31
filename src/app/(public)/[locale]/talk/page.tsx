import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Button } from "@/components/primer/Button";
import { PageBanner } from "@/components/primer/PageBanner";
import { NextSteps } from "@/components/requests/NextSteps";
import { TalkForm } from "@/components/requests/TalkForm";
import { pageAlternates } from "@/lib/page-alternates";

export const revalidate = 3600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "requests.talkPage" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: pageAlternates(locale, "/talk"),
  };
}

export default async function TalkPage({ params }: { params: Params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("requests.talkPage");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <PageBanner title={t("title")} lead={t("lead")} art="lantern" tone="evening" />
      <div className="grid gap-12 pt-10 pb-24 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
        <TalkForm />
        <NextSteps title={t("nextTitle")} steps={[t("next1"), t("next2")]}>
          <Button href="/learn/discover-becoming-muslim" variant="quiet">
            {t("readLink")}
          </Button>
        </NextSteps>
      </div>
    </div>
  );
}
