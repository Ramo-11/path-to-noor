import type { ContactMethod, HelpKind, HelpStatus } from "@/lib/help-request-types";

export const KIND_LABELS: Record<HelpKind, string> = {
  islam: "Accept Islam",
  talk: "Talk privately",
  kit: "Quran or welcome kit",
  mentor: "Mentor",
};

export const STATUS_LABELS: Record<HelpStatus, string> = {
  new: "New",
  in_progress: "In progress",
  done: "Done",
};

export const METHOD_LABELS: Record<ContactMethod, string> = {
  email: "Email",
  call: "Phone call",
  text: "Text message",
};
