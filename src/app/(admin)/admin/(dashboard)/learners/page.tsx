import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import {
  LEARNER_FILTERS,
  getLearnerCounts,
  getLearners,
  type LearnerFilter,
} from "@/lib/admin-learners";
import { paginationSchema } from "@/lib/validations";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FilterTabs } from "@/components/admin/FilterTabs";
import { Pagination } from "@/components/admin/Pagination";
import { SearchBar } from "@/components/admin/SearchBar";

const FILTER_LABELS: Record<LearnerFilter, string> = {
  all: "All",
  active: "Active",
  quiet: "Gone quiet",
  not_started: "Not started",
  waiting: "Waiting for a mentor",
};

const FILTER_NOTES: Record<LearnerFilter, string> = {
  all: "Most recently active first.",
  active: "Seen in the last 14 days.",
  quiet: "Started learning, then not seen for 14 days. A short note from a mentor may help.",
  not_started: "Joined more than 7 days ago and has not finished a lesson.",
  waiting: "Asked for a mentor and has not been matched yet.",
};

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function LearnersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdminPage();
  const raw = await searchParams;
  const { page, limit } = paginationSchema.parse({ page: raw.page });
  const everyone = raw.who === "everyone";
  const filter = LEARNER_FILTERS.find((key) => key === raw.show) ?? "all";
  const search = typeof raw.search === "string" ? raw.search : undefined;

  const [counts, { rows, total }] = await Promise.all([
    getLearnerCounts(!everyone),
    getLearners({ newMuslimsOnly: !everyone, filter, search, page, limit }),
  ]);

  const link = (who: boolean, show: LearnerFilter) => {
    const params = new URLSearchParams();
    if (who) params.set("who", "everyone");
    if (show !== "all") params.set("show", show);
    const query = params.toString();
    return `/admin/learners${query ? `?${query}` : ""}`;
  };

  return (
    <div>
      <AdminPageHeader title="Progress" description="How each learner is doing, and who may need help" icon={TrendingUp} />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBar />
        <FilterTabs
          label="Choose learners"
          tabs={[
            { href: link(false, filter), label: "New Muslims", active: !everyone },
            { href: link(true, filter), label: "Everyone", active: everyone },
          ]}
        />
      </div>
      <FilterTabs
        label="Filter by progress"
        tabs={LEARNER_FILTERS.map((key) => ({
          href: link(everyone, key),
          label: `${FILTER_LABELS[key]} (${counts[key]})`,
          active: filter === key,
        }))}
      />
      <p className="mt-3 mb-4 text-sm text-slate-500 dark:text-slate-400">{FILTER_NOTES[filter]}</p>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-slate-500 dark:text-slate-400">
          No learners here.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                {["Learner", "Main path", "Lessons done", "Last active", "Mentor", "Joined"].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-medium whitespace-nowrap">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/users/${row.id}`}
                      className="font-medium text-primary-700 dark:text-primary-400 hover:underline"
                    >
                      {row.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    {row.path ? (
                      <>
                        <p>{row.path.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {row.path.done} of {row.path.total} lessons
                        </p>
                      </>
                    ) : (
                      "Not started"
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.lessonsDone}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {row.lastActiveAt ? day.format(new Date(row.lastActiveAt)) : "Not recorded yet"}
                  </td>
                  <td className="px-4 py-3">
                    {row.mentor === "matched" ? row.mentorName : row.mentor === "waiting" ? "Waiting for a match" : "None"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{day.format(new Date(row.joinedAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={Math.ceil(total / limit) || 1} total={total} />
    </div>
  );
}
