import "server-only";

import { connectDB } from "@/db/connection";
import { ContactMessage } from "@/db/models/ContactMessage";
import { LessonReport } from "@/db/models/LessonReport";
import { MentorApplication } from "@/db/models/MentorApplication";
import { MentorRequest } from "@/db/models/MentorRequest";
import { countNewHelpRequests } from "@/lib/help-requests";

export interface AttentionItem {
  key: string;
  label: string;
  count: number;
  href: string;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export async function getAttention(): Promise<AttentionItem[]> {
  await connectDB();
  const [help, messages, requests, volunteers, reports] = await Promise.all([
    countNewHelpRequests(),
    ContactMessage.countDocuments({ kind: "message", status: "open" }),
    MentorRequest.countDocuments({ status: "pending" }),
    MentorApplication.countDocuments({ status: "pending" }),
    LessonReport.countDocuments({ kind: "report", status: "open" }),
  ]);

  const requestsPage = "/admin/requests";

  return [
    {
      key: "islam",
      count: help.islam,
      label: plural(help.islam, "person wants to accept Islam", "people want to accept Islam"),
      href: requestsPage,
    },
    {
      key: "talk",
      count: help.talk,
      label: plural(help.talk, "person would like to talk privately", "people would like to talk privately"),
      href: requestsPage,
    },
    {
      key: "visitorMentor",
      count: help.mentor,
      label: plural(help.mentor, "visitor asked for a mentor", "visitors asked for a mentor"),
      href: requestsPage,
    },
    {
      key: "kit",
      count: help.kit,
      label: plural(help.kit, "Quran or welcome kit request is new", "Quran or welcome kit requests are new"),
      href: requestsPage,
    },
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
