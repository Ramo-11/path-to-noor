import Link from "next/link";
import { Inbox } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { HelpRequest } from "@/db/models/HelpRequest";
import { User } from "@/db/models/User";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { HELP_KINDS, HELP_STATUSES, type HelpKind, type HelpStatus } from "@/lib/help-request-types";
import { RequestCard, type RequestRow } from "./RequestCard";
import { KIND_LABELS, STATUS_LABELS } from "./labels";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const STATUS_TABS = ["open", ...HELP_STATUSES, "all"] as const;
type StatusTab = (typeof STATUS_TABS)[number];

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((item) => item === value) ?? fallback;
}

function statusFilter(tab: StatusTab): { status?: HelpStatus | { $in: HelpStatus[] } } {
  if (tab === "all") return {};
  if (tab === "open") return { status: { $in: ["new", "in_progress"] } };
  return { status: tab };
}

async function load(kind: HelpKind | "all", status: StatusTab, page: number) {
  await connectDB();
  const filter = {
    kind: kind === "all" ? { $in: [...HELP_KINDS] } : kind,
    ...statusFilter(status),
  };
  const [docs, total, mentors] = await Promise.all([
    HelpRequest.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    HelpRequest.countDocuments(filter),
    User.find({ userType: "mentor", isActive: true }).select("name email").sort({ name: 1 }).limit(500).lean(),
  ]);
  const handlerIds = docs.flatMap((doc) => (doc.handledBy ? [doc.handledBy] : []));
  const handlers = await User.find({ _id: { $in: handlerIds } }).select("name").lean();
  const nameOf = new Map(handlers.map((user) => [user._id.toString(), user.name]));

  const rows: RequestRow[] = docs.map((doc) => ({
    id: doc._id.toString(),
    kind: doc.kind,
    status: doc.status,
    locale: doc.locale,
    name: doc.name,
    contactMethod: doc.contactMethod,
    contact: doc.contact,
    speakWith: doc.speakWith,
    gender: doc.gender,
    items: doc.items,
    readingLanguage: doc.readingLanguage,
    city: doc.city,
    country: doc.country,
    address: doc.address,
    message: doc.message,
    adminNote: doc.adminNote ?? "",
    mentorId: doc.mentorId?.toString() ?? "",
    handledBy: doc.handledBy ? (nameOf.get(doc.handledBy.toString()) ?? "") : "",
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }));

  return {
    rows,
    total,
    mentors: mentors.map((m) => ({ id: m._id.toString(), name: m.name, email: m.email })),
  };
}

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const kind = pick(params.kind, ["all", ...HELP_KINDS] as const, "all");
  const status = pick(params.status, STATUS_TABS, "open");
  const page = Math.min(Math.max(Math.trunc(Number(params.page)) || 1, 1), 10_000);

  let result: Awaited<ReturnType<typeof load>> | null = null;
  try {
    result = await load(kind, status, page);
  } catch (error) {
    console.error("[admin/requests] could not load:", error);
  }

  const href = (next: { kind?: string; status?: string }) =>
    `/admin/requests?${new URLSearchParams({ kind, status, ...next })}`;
  const tab = (active: boolean) =>
    `rounded-lg border px-3 py-2 text-sm ${
      active
        ? "border-primary-500 font-medium text-primary-700 dark:text-primary-300"
        : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400"
    }`;

  return (
    <div>
      <AdminPageHeader
        title="Requests"
        description="Private requests from the public site. Only admins can read them."
        icon={Inbox}
      />

      <nav aria-label="Request type" className="mb-3 flex flex-wrap gap-2">
        {(["all", ...HELP_KINDS] as const).map((value) => (
          <Link
            key={value}
            href={href({ kind: value })}
            aria-current={kind === value ? "page" : undefined}
            className={tab(kind === value)}
          >
            {value === "all" ? "All types" : KIND_LABELS[value]}
          </Link>
        ))}
      </nav>
      <nav aria-label="Request status" className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((value) => (
          <Link
            key={value}
            href={href({ status: value })}
            aria-current={status === value ? "page" : undefined}
            className={tab(status === value)}
          >
            {value === "open" ? "Open" : value === "all" ? "Any status" : STATUS_LABELS[value]}
          </Link>
        ))}
      </nav>

      {!result ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
          Requests could not be loaded. Reload the page to try again.
        </div>
      ) : result.rows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {status === "open" ? "Nothing is waiting." : "No requests here."}
        </div>
      ) : (
        <>
          <ul className="space-y-4">
            {result.rows.map((row) => (
              <RequestCard key={`${row.id}-${row.updatedAt}`} row={row} mentors={result.mentors} />
            ))}
          </ul>
          <Pagination
            page={page}
            total={result.total}
            totalPages={Math.ceil(result.total / PAGE_SIZE) || 1}
          />
        </>
      )}
    </div>
  );
}
