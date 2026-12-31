export const HELP_KINDS = ["islam", "talk", "kit", "mentor"] as const;
export type HelpKind = (typeof HELP_KINDS)[number];

export const HELP_STATUSES = ["new", "in_progress", "done"] as const;
export type HelpStatus = (typeof HELP_STATUSES)[number];

export const CONTACT_METHODS = ["email", "call", "text"] as const;
export type ContactMethod = (typeof CONTACT_METHODS)[number];

export const SPEAK_WITH = ["any", "man", "woman"] as const;
export type SpeakWith = (typeof SPEAK_WITH)[number];

export const KIT_ITEMS = ["quran", "kit"] as const;
export type KitItem = (typeof KIT_ITEMS)[number];

export const GENDERS = ["male", "female"] as const;
export type Gender = (typeof GENDERS)[number];

export type HelpCounts = Record<HelpKind | "total", number>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return EMAIL.test(value.trim());
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s().-]+$/.test(value.trim()) && digits.length >= 7 && digits.length <= 15;
}
