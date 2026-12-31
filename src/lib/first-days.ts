import { z } from "zod";

export const FIRST_DAYS_HREF = "/first-30-days";
export const FIRST_DAYS_STORAGE_KEY = "bd.firstDays";
export const FIRST_DAYS_NEXT_HREF = "/paths/res-living-as-a-muslim";

export interface FirstDaysItem {
  id: string;
  lessons: string[];
  href?: string;
}

export interface FirstDaysWeek {
  id: "week2" | "week3" | "week4";
  items: FirstDaysItem[];
}

export const FIRST_WEEK: FirstDaysItem[] = [
  { id: "shahada", lessons: ["res-saying-shahadah", "res-meaning-shahadah"] },
  { id: "wudu", lessons: ["res-how-to-wudu"] },
  { id: "prayerTimes", lessons: ["res-daily-prayer-count"] },
  { id: "prayAlong", lessons: ["res-prayer-parts"] },
  { id: "fatiha", lessons: ["res-recite-fatiha"] },
  { id: "talk", lessons: [], href: "/mentor" },
  { id: "pillars", lessons: ["res-five-pillars"] },
];

export const LATER_WEEKS: FirstDaysWeek[] = [
  {
    id: "week2",
    items: [
      { id: "bowing", lessons: ["res-say-in-rukuu", "res-say-in-sujuud"] },
      { id: "sitting", lessons: ["res-recite-tahiyyaat"] },
      { id: "shortSurah", lessons: ["res-recite-ikhlaas"] },
    ],
  },
  {
    id: "week3",
    items: [
      { id: "faith", lessons: ["res-five-beliefs"] },
      { id: "fatihaMeaning", lessons: ["res-meaning-fatiha"] },
      { id: "friday", lessons: ["res-jumuah-prayer"] },
    ],
  },
  {
    id: "week4",
    items: [
      { id: "food", lessons: ["res-pork-prohibition", "res-alcohol-prohibition"] },
      { id: "phrases", lessons: ["res-meaning-alhamdulillah", "res-meaning-inshallah"] },
      { id: "next", lessons: [], href: FIRST_DAYS_NEXT_HREF },
    ],
  },
];

export const FIRST_DAYS_ITEMS: FirstDaysItem[] = [
  ...FIRST_WEEK,
  ...LATER_WEEKS.flatMap((week) => week.items),
];

export const FIRST_DAYS_IDS = FIRST_DAYS_ITEMS.map((item) => item.id);

export function toFirstDaysIds(value: unknown): string[] {
  return Array.isArray(value) ? FIRST_DAYS_IDS.filter((id) => value.includes(id)) : [];
}

export function withFirstDaysItem(ids: string[], changed: string[], done: boolean): string[] {
  return FIRST_DAYS_IDS.filter((id) => (changed.includes(id) ? done : ids.includes(id)));
}

export const firstDaysBodySchema = z
  .object({
    ids: z
      .array(z.string().refine((id) => FIRST_DAYS_IDS.includes(id)))
      .min(1)
      .max(FIRST_DAYS_IDS.length),
    done: z.boolean(),
  })
  .strict();
