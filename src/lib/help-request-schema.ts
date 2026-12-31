import { z } from "zod";
import { emailSchema, localeSchema } from "@/lib/validations";
import { isTimeZone } from "@/lib/class-time";
import {
  CONTACT_METHODS,
  GENDERS,
  HELP_STATUSES,
  KIT_ITEMS,
  SPEAK_WITH,
  isPhone,
} from "@/lib/help-request-types";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

const common = {
  submissionId: z.uuid(),
  locale: localeSchema,
  name: z.string().trim().min(1).max(100),
  message: optionalText(2000),
};

const talkFields = {
  ...common,
  contactMethod: z.enum(CONTACT_METHODS),
  contact: z.string().trim().min(1).max(254),
  speakWith: z.enum(SPEAK_WITH),
};

const talkSchema = (kind: "islam" | "talk") => z.object({ kind: z.literal(kind), ...talkFields });

export const helpRequestSchema = z
  .discriminatedUnion("kind", [
    talkSchema("islam"),
    talkSchema("talk"),
    z.object({
      kind: z.literal("mentor"),
      ...common,
      contactMethod: z.literal("email"),
      contact: emailSchema,
      gender: z.enum(GENDERS),
    }),
    z.object({
      kind: z.literal("kit"),
      ...common,
      contactMethod: z.literal("email"),
      contact: emailSchema,
      items: z
        .array(z.enum(KIT_ITEMS))
        .min(1)
        .max(KIT_ITEMS.length)
        .transform((v) => [...new Set(v)]),
      readingLanguage: optionalText(60),
      city: z.string().trim().min(1).max(100),
      country: z.string().trim().min(1).max(100),
      address: optionalText(500),
    }),
  ])
  .transform((v, ctx) => {
    if (v.contactMethod !== "email") {
      if (isPhone(v.contact)) return v;
    } else {
      const email = emailSchema.safeParse(v.contact);
      if (email.success) return { ...v, contact: email.data };
    }
    ctx.addIssue({ code: "custom", path: ["contact"], message: "Invalid contact" });
    return z.NEVER;
  });

export type HelpRequestInput = z.infer<typeof helpRequestSchema>;

export const helpRequestUpdateSchema = z
  .object({
    updatedAt: z.iso.datetime(),
    status: z.enum(HELP_STATUSES).optional(),
    adminNote: z.string().trim().max(2000).optional(),
    mentorId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/)
      .nullable()
      .optional(),
  })
  .strict();

const localeText = (max: number) =>
  z.object({
    en: z.string().trim().max(max),
    ar: z.string().trim().max(max),
    es: z.string().trim().max(max),
  });

export const launchInfoSchema = z.object({
  sundayClass: z.object({
    startTime: z.union([
      z.literal(""),
      z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a start time."),
    ]),
    durationMinutes: z
      .number("Enter how many minutes the class lasts.")
      .int()
      .min(15, "The class must last at least 15 minutes.")
      .max(480, "The class can last 8 hours at most."),
    timeZone: z.string().max(60).refine(isTimeZone, "Choose a time zone."),
    joinUrl: z.union([
      z.literal(""),
      z
        .url({ protocol: /^https$/, error: "Enter a full link that starts with https://" })
        .max(1000),
    ]),
    place: z.string().trim().max(200),
    note: localeText(500),
  }),
  kit: z.object({ open: z.boolean(), note: localeText(500) }),
});
