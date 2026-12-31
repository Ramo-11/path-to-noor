import { z } from "zod";
import { STAGES } from "@/lib/stages";

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

/** English required, Arabic and Spanish optional (defaults to "") */
const bilingualStringArOptional = z.object({
  en: z.string().min(1, "English text is required"),
  ar: z.string().default(""),
  es: z.string().default(""),
});


const bilingualAny = z.object({
  en: z.any(),
  ar: z.any(),
  es: z.any(),
});

const slugField = z
  .string()
  .min(1, "Slug is required")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must be lowercase alphanumeric with hyphens"
  );

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const objectIdString = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const audienceField = z.enum(["all", "revert", "mentor"]).default("all");
const guestAccessibleField = z.boolean().default(true);

// ---------------------------------------------------------------------------
// Pagination (used by admin list pages to parse searchParams)
// ---------------------------------------------------------------------------

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

// ---------------------------------------------------------------------------
// Topic
// ---------------------------------------------------------------------------

export const createTopicSchema = z.object({
  name: bilingualStringArOptional,
  description: bilingualStringArOptional,
  slug: slugField.optional(),
  icon: z.string().default(""),
  parent: objectIdString.nullable().default(null),
  order: z.number().int().min(1).default(1),
  audience: audienceField,
  guestAccessible: guestAccessibleField,
  published: z.boolean().default(false),
});

const bilingualStringArOptionalPartial = z.object({
  en: z.string().min(1, "English text is required").optional(),
  ar: z.string().optional(),
  es: z.string().optional(),
});

export const updateTopicSchema = z.object({
  name: bilingualStringArOptionalPartial.optional(),
  description: bilingualStringArOptionalPartial.optional(),
  slug: slugField.optional(),
  icon: z.string().optional(),
  parent: objectIdString.nullable().optional(),
  order: z.number().int().min(1).optional(),
  audience: z.enum(["all", "revert", "mentor"]).optional(),
  guestAccessible: z.boolean().optional(),
  published: z.boolean().optional(),
});

export type CreateTopicInput = z.infer<typeof createTopicSchema>;
export type UpdateTopicInput = z.infer<typeof updateTopicSchema>;

// ---------------------------------------------------------------------------
// Module
// ---------------------------------------------------------------------------

export const createModuleSchema = z.object({
  title: bilingualStringArOptional,
  description: bilingualStringArOptional,
  slug: slugField.optional(),
  thumbnail: z.string().default(""),
  topics: z.array(objectIdString).min(1, "At least one topic is required"),
  lessons: z
    .array(
      z.object({
        lessonId: objectIdString,
        order: z.number().int().min(1).default(1),
      })
    )
    .default([]),
  audience: audienceField,
  guestAccessible: guestAccessibleField,
  published: z.boolean().default(false),
});

export const updateModuleSchema = z.object({
  title: bilingualStringArOptionalPartial.optional(),
  description: bilingualStringArOptionalPartial.optional(),
  slug: slugField.optional(),
  thumbnail: z.string().optional(),
  topics: z.array(objectIdString).optional(),
  lessons: z
    .array(
      z.object({
        lessonId: objectIdString,
        order: z.number().int().min(1).default(1),
      })
    )
    .optional(),
  audience: z.enum(["all", "revert", "mentor"]).optional(),
  guestAccessible: z.boolean().optional(),
  published: z.boolean().optional(),
});

export type CreateModuleInput = z.infer<typeof createModuleSchema>;
export type UpdateModuleInput = z.infer<typeof updateModuleSchema>;

// ---------------------------------------------------------------------------
// Lesson
// ---------------------------------------------------------------------------

export const createLessonSchema = z.object({
  title: bilingualStringArOptional,
  content: bilingualAny.default({ en: null, ar: null, es: null }),
  slug: slugField.optional(),
  moduleId: objectIdString,
  estimatedMinutes: z.number().int().positive().default(5),
  audience: audienceField,
  guestAccessible: guestAccessibleField,
  published: z.boolean().default(false),
});

export const updateLessonSchema = z.object({
  title: bilingualStringArOptionalPartial.optional(),
  content: bilingualAny.optional(),
  slug: slugField.optional(),
  moduleId: objectIdString.optional(),
  estimatedMinutes: z.number().int().positive().optional(),
  audience: z.enum(["all", "revert", "mentor"]).optional(),
  guestAccessible: z.boolean().optional(),
  published: z.boolean().optional(),
});

export type CreateLessonInput = z.infer<typeof createLessonSchema>;
export type UpdateLessonInput = z.infer<typeof updateLessonSchema>;

// ---------------------------------------------------------------------------
// Learning Path
// ---------------------------------------------------------------------------

const learningPathOutcomeSchema = z.object({
  en: z.string().max(200).default(""),
  ar: z.string().max(200).default(""),
  es: z.string().max(200).default(""),
});

const outcomesField = z
  .array(learningPathOutcomeSchema)
  .max(20)
  .default([])
  .transform((items) =>
    items
      .map((o) => ({ en: o.en.trim(), ar: (o.ar || "").trim(), es: (o.es || "").trim() }))
      .filter((o) => o.en.length > 0)
      .slice(0, 8)
  );

export const createLearningPathSchema = z.object({
  title: bilingualStringArOptional,
  description: bilingualStringArOptional,
  slug: slugField.optional(),
  thumbnail: z.string().default(""),
  stage: z.enum(STAGES).default("beginning"),
  order: z.number().int().min(1).default(1),
  outcomes: outcomesField,
  estimatedHours: z.number().positive().default(1),
  modules: z
    .array(
      z.object({
        moduleId: objectIdString,
        order: z.number().int().min(1).default(1),
      })
    )
    .default([]),
  audience: audienceField,
  guestAccessible: guestAccessibleField,
  published: z.boolean().default(false),
});

export const updateLearningPathSchema = z.object({
  title: bilingualStringArOptionalPartial.optional(),
  description: bilingualStringArOptionalPartial.optional(),
  slug: slugField.optional(),
  thumbnail: z.string().optional(),
  stage: z.enum(STAGES).optional(),
  order: z.number().int().min(1).optional(),
  outcomes: outcomesField.optional(),
  estimatedHours: z.number().positive().optional(),
  modules: z
    .array(
      z.object({
        moduleId: objectIdString,
        order: z.number().int().min(1).default(1),
      })
    )
    .optional(),
  audience: z.enum(["all", "revert", "mentor"]).optional(),
  guestAccessible: z.boolean().optional(),
  published: z.boolean().optional(),
});

export type CreateLearningPathInput = z.infer<typeof createLearningPathSchema>;
export type UpdateLearningPathInput = z.infer<typeof updateLearningPathSchema>;

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

const quizOptionSchema = z.object({
  text: bilingualStringArOptional,
  isCorrect: z.boolean(),
});

const quizQuestionSchema = z.object({
  question: bilingualStringArOptional,
  options: z.array(quizOptionSchema).min(2, "At least 2 options are required"),
  explanation: bilingualStringArOptional.optional().default({ en: "", ar: "", es: "" }),
});

export const createQuizSchema = z.object({
  lessonId: objectIdString,
  required: z.boolean().default(false),
  passingScore: z.number().min(0).max(100).default(70),
  questions: z.array(quizQuestionSchema).min(1, "At least 1 question is required"),
});

export const updateQuizSchema = z.object({
  lessonId: objectIdString.optional(),
  required: z.boolean().optional(),
  passingScore: z.number().min(0).max(100).optional(),
  questions: z
    .array(quizQuestionSchema)
    .min(1, "At least 1 question is required")
    .optional(),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type UpdateQuizInput = z.infer<typeof updateQuizSchema>;

// ---------------------------------------------------------------------------
// User (update only — users are created via auth providers)
// ---------------------------------------------------------------------------

export const updateUserSchema = z.object({
  role: z.enum(["super_admin", "admin", "user"]).optional(),
  isActive: z.boolean().optional(),
  preferredLanguage: z.enum(["en", "ar", "es"]).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

const adminUserType = z.enum(["revert", "mentor"]).nullable();
const adminUserTrack = z.enum(["curious", "new", "muslim"]).nullable();
const adminUserName = z.string().trim().min(1, "Name is required").max(100, "Name is too long");
const adminUserEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Email is required")
  .max(254, "Email is too long")
  .email("Enter a valid email address");

export const adminCreateUserSchema = z
  .object({
    name: adminUserName,
    email: adminUserEmail,
    userType: adminUserType.default(null),
    track: adminUserTrack.default(null),
    preferredLanguage: z.enum(["en", "ar", "es"]).default("en"),
    mode: z.enum(["invite", "password"]),
    password: z.string().max(128, "Password is too long").optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.mode !== "password") return;
    const result = z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[a-z]/, "Password must contain a lowercase letter")
      .regex(/[A-Z]/, "Password must contain an uppercase letter")
      .regex(/[0-9]/, "Password must contain a number")
      .safeParse(value.password ?? "");
    if (!result.success) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: result.error.issues[0]?.message ?? "Password is not strong enough",
      });
    }
  });

export const adminUpdateUserSchema = z
  .object({
    name: adminUserName.optional(),
    email: adminUserEmail.optional(),
    userType: adminUserType.optional(),
    track: adminUserTrack.optional(),
    preferredLanguage: z.enum(["en", "ar", "es"]).optional(),
    isActive: z.boolean().optional(),
    emailVerified: z.boolean().optional(),
  })
  .strict();

export const adminBulkDeleteSchema = z
  .object({
    ids: z.array(objectIdString).min(1, "Select at least one user").max(200, "Select 200 users or fewer"),
  })
  .strict();

// ---------------------------------------------------------------------------
// Auth-related shared schemas
// ---------------------------------------------------------------------------

export const userTypeSchema = z.enum(["revert", "mentor"]);

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Email is required")
  .max(254, "Email is too long")
  .email("Invalid email address");

export const localeSchema = z.enum(["en", "ar", "es"]);

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: emailSchema,
  password: passwordSchema,
  userType: userTypeSchema.optional(),
  track: z.enum(["curious", "new", "muslim"]).optional().catch(undefined),
  locale: localeSchema.optional().default("en"),
});

export const setUserTypeSchema = z.object({
  userType: userTypeSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
  locale: localeSchema.optional().default("en"),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(32).max(256),
});

export const createSystemUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: emailSchema,
  role: z.enum(["admin", "super_admin"]),
  emailNotices: z.boolean().default(false),
  promoteExisting: z.boolean().default(false),
});

export const updateSystemUserSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(100).optional(),
    role: z.enum(["admin", "super_admin"]).optional(),
    isActive: z.boolean().optional(),
    emailNotices: z.boolean().optional(),
  })
  .strict();

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: passwordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordSchema,
});

export const CONTACT_TOPICS = ["question", "mentor", "technical", "feedback", "other"] as const;

export const contactSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: emailSchema,
    topic: z.enum(CONTACT_TOPICS),
    subject: z.string().trim().max(120).optional().default(""),
    message: z.string().trim().min(1).max(5000),
  })
  .refine((v) => v.topic !== "other" || v.subject.length > 0, { path: ["subject"] });

export const bookmarkSchema = z.object({
  lessonId: objectIdString,
});

export const mentorRequestUpdateSchema = z.object({
  mentorId: objectIdString.optional(),
  status: z.enum(["pending", "assigned", "rejected"]).optional(),
  adminNote: z.string().max(2000).optional(),
  notifyMentor: z.boolean().optional(),
  notifyMentee: z.boolean().optional(),
});

export const mentorRequestCreateSchema = z.object({
  message: z.string().trim().max(2000).optional().default(""),
});

export const quizSubmitSchema = z.object({
  quizId: objectIdString,
  answers: z.array(z.number().int().min(0)).min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type ContactInput = z.infer<typeof contactSchema>;

// ---------------------------------------------------------------------------
// Story
// ---------------------------------------------------------------------------

export const createStorySchema = z.object({
  personName: bilingualStringArOptional,
  title: bilingualStringArOptional,
  excerpt: bilingualStringArOptional,
  content: z.object({
    en: z.string().default(""),
    ar: z.string().default(""),
    es: z.string().default(""),
  }).default({ en: "", ar: "", es: "" }),
  videoUrl: z.string().default(""),
  videoType: z.enum(["youtube", "upload", "none"]).default("none"),
  thumbnail: z.string().default(""),
  type: z.enum(["text", "video", "both"]).default("text"),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

export const updateStorySchema = z.object({
  personName: bilingualStringArOptionalPartial.optional(),
  title: bilingualStringArOptionalPartial.optional(),
  excerpt: bilingualStringArOptionalPartial.optional(),
  content: z.object({
    en: z.string().optional(),
    ar: z.string().optional(),
    es: z.string().optional(),
  }).optional(),
  videoUrl: z.string().optional(),
  videoType: z.enum(["youtube", "upload", "none"]).optional(),
  thumbnail: z.string().optional(),
  type: z.enum(["text", "video", "both"]).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
});

export type CreateStoryInput = z.infer<typeof createStorySchema>;
export type UpdateStoryInput = z.infer<typeof updateStorySchema>;

export const progressSchema = z.object({
  lessonId: objectIdString,
});
