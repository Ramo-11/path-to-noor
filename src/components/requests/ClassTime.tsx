"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { nextSundayClass } from "@/lib/class-time";
import { useMounted } from "@/lib/use-mounted";

interface ClassTimeProps {
  startTime: string;
  durationMinutes: number;
  timeZone: string;
}

export function ClassTime({ startTime, durationMinutes, timeZone }: ClassTimeProps) {
  const t = useTranslations("sundayClass");
  const locale = useLocale();
  const mounted = useMounted();
  const [now] = useState(() => Date.now());
  if (!mounted) return <p className="min-h-[1.65em]" aria-hidden="true" />;

  const { start } = nextSundayClass({ startTime, durationMinutes, timeZone }, now);
  const when = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(start);

  return <p className="min-h-[1.65em] text-ink-2">{t("nextInYourTime", { when })}</p>;
}
