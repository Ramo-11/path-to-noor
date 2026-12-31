"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/primer/Button";
import { useLearner } from "@/lib/use-learner";

export function TalkBand() {
  const t = useTranslations("requests.band");
  const { me } = useLearner();
  if (me?.user.userType === "mentor" || me?.track === "muslim") return null;

  return (
    <section aria-labelledby="home-talk" className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start gap-5 rounded-[var(--radius-panel)] bg-stage1-tint px-6 py-7 sm:px-10 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="home-talk" className="text-heading font-semibold text-balance">
            {t("title")}
          </h2>
          <p className="mt-1 text-ink-2">{t("line")}</p>
        </div>
        <Button href="/talk" variant="secondary" size="lg" className="shrink-0">
          {t("cta")}
        </Button>
      </div>
    </section>
  );
}
