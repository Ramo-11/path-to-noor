import "server-only";

import { connectDB } from "@/db/connection";
import { ContactMessage } from "@/db/models/ContactMessage";
import { LessonReport } from "@/db/models/LessonReport";
import { MentorApplication } from "@/db/models/MentorApplication";
import { MentorRequest } from "@/db/models/MentorRequest";

export interface AttentionItem {
  key: string;
  label: string;
  count: number;
  href: string;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export async function getAttention(): Promise<AttentionItem[]> {
  await connectDB();
  const [messages, requests, volunteers, reports] = await Promise.all([
    ContactMessage.countDocuments({ kind: "message", status: "open" }),
    MentorRequest.countDocuments({ status: "pending" }),
    MentorApplication.countDocuments({ status: "pending" }),
    LessonReport.countDocuments({ kind: "report", status: "open" }),
  ]);

  return [
    {
      key: "messages",
      count: messages,
      label: plural(messages, "message is waiting for a reply", "messages are waiting for a reply"),
      href: "/admin/messages",
    },
    {
      key: "mentorRequests",
      count: requests,
      label: plural(requests, "mentor request is waiting for a match", "mentor requests are waiting for a match"),
      href: "/admin/mentorship",
    },
    {
      key: "volunteers",
      count: volunteers,
      label: plural(volunteers, "volunteer application is waiting for review", "volunteer applications are waiting for review"),
      href: "/admin/mentorship?tab=volunteers",
    },
    {
      key: "lessonReports",
      count: reports,
      label: plural(reports, "lesson problem was reported", "lesson problems were reported"),
      href: "/admin/reports",
    },
  ].filter((item) => item.count > 0);
}
