import { Mail } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { ContactMessage } from "@/db/models/ContactMessage";
import { paginationSchema } from "@/lib/validations";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { Pagination } from "@/components/admin/Pagination";
import { MessageList, type MessageRow } from "./MessageList";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const raw = await searchParams;
  const { page, limit } = paginationSchema.parse({ page: raw.page });
  const status = raw.status === "answered" ? "answered" : "open";

  await connectDB();
  const [messages, open, answered] = await Promise.all([
    ContactMessage.find({ kind: "message", status })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    ContactMessage.countDocuments({ kind: "message", status: "open" }),
    ContactMessage.countDocuments({ kind: "message", status: "answered" }),
  ]);
  const total = status === "open" ? open : answered;

  const rows: MessageRow[] = messages.map((m) => ({
    id: m._id.toString(),
    name: m.name,
    email: m.email,
    subject: m.subject,
    message: m.message,
    status: m.status,
    answeredBy: m.answeredBy ?? null,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Questions and notes sent through the contact form"
        icon={Mail}
      />
      <div className="mb-6">
        <FilterTabs
          label="Filter messages"
          tabs={[
            { href: "/admin/messages", label: `Waiting (${open})`, active: status === "open" },
            { href: "/admin/messages?status=answered", label: `Answered (${answered})`, active: status === "answered" },
          ]}
        />
      </div>
      <MessageList rows={rows} emptyText={status === "open" ? "No messages are waiting." : "No answered messages yet."} />
      <Pagination page={page} totalPages={Math.ceil(total / limit) || 1} total={total} />
    </div>
  );
}
