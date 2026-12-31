import { NextRequest, NextResponse } from "next/server";
import { sendContactFormEmail } from "@/lib/email";
import { rateLimitShared, getClientIp } from "@/lib/rate-limit";
import { checkBot } from "@/lib/bot-guard";
import { connectDB } from "@/db/connection";
import { ContactMessage } from "@/db/models/ContactMessage";
import { contactSchema, CONTACT_TOPICS } from "@/lib/validations";

const TOPIC_LABELS: Record<(typeof CONTACT_TOPICS)[number], string> = {
  question: "Question",
  mentor: "Mentor request",
  technical: "Technical issue",
  feedback: "Feedback or lesson correction",
  other: "Other",
};

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const limit = await rateLimitShared(`contact:${ip}`, 3, 15 * 60 * 1000);
    if (!limit.success) {
      return NextResponse.json({ error: "rate_limit" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    const verdict = await checkBot(body, request, "contact");
    if (verdict === "bot") return NextResponse.json({ success: true });
    if (verdict === "challenge_failed") {
      return NextResponse.json({ error: "verification_failed" }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form for errors." },
        { status: 400 }
      );
    }
    const { name, email, subject, message, topic } = parsed.data;
    const label = topic === "other" ? subject.replace(/[\r\n]+/g, " ") : TOPIC_LABELS[topic];

    const [saved, emailed] = await Promise.allSettled([
      connectDB().then(() =>
        ContactMessage.create({ name, email, topic, subject: label, message })
      ),
      sendContactFormEmail({ name, email, subject: label, message }),
    ]);
    if (saved.status === "rejected") {
      console.error("[API] POST /contact could not save the message:", saved.reason);
    }
    const reached = saved.status === "fulfilled" || (emailed.status === "fulfilled" && emailed.value);
    if (!reached) throw new Error("message was neither saved nor emailed");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] POST /contact error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
