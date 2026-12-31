import "server-only";
import { createHash } from "node:crypto";
import { connectDB } from "@/db/connection";
import { HelpRequest } from "@/db/models/HelpRequest";
import { canonicalEmail } from "@/lib/bot-guard";
import { sendAdminHelpRequestEmail } from "@/lib/email";
import { rateLimitShared } from "@/lib/rate-limit";
import type { HelpRequestInput } from "@/lib/help-request-schema";
import { HELP_KINDS, type HelpCounts } from "@/lib/help-request-types";

const HOUR = 60 * 60 * 1000;
const MAX_PER_PERSON_PER_DAY = 4;
const MAX_NOTICES_PER_HOUR = 20;

function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function countNewHelpRequests(): Promise<HelpCounts> {
  await connectDB();
  const counts = await Promise.all(
    HELP_KINDS.map((kind) => HelpRequest.countDocuments({ kind, status: "new" }))
  );
  const byKind = Object.fromEntries(HELP_KINDS.map((kind, i) => [kind, counts[i]]));
  return { ...byKind, total: counts.reduce((sum, n) => sum + n, 0) } as HelpCounts;
}

export async function createHelpRequest(input: HelpRequestInput): Promise<"saved" | "too_many"> {
  const { submissionId, ...fields } = input;
  const _id = digest(submissionId + JSON.stringify(fields)).slice(0, 24);

  await connectDB();
  if (await HelpRequest.exists({ _id })) return "saved";

  const person =
    fields.contactMethod === "email" ? canonicalEmail(fields.contact) : fields.contact.replace(/\D/g, "");
  const limit = await rateLimitShared(`help-person:${digest(person)}`, MAX_PER_PERSON_PER_DAY, 24 * HOUR);
  if (!limit.success) return "too_many";

  try {
    await HelpRequest.create({ _id, ...fields });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return "saved";
    throw error;
  }

  const notices = await rateLimitShared("help-notices", MAX_NOTICES_PER_HOUR, HOUR);
  if (notices.success) await sendAdminHelpRequestEmail(fields.kind);
  return "saved";
}
