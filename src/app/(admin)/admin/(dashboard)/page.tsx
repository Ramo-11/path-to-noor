import Link from "next/link";
import { BookOpen, Route, GraduationCap, Users, Layers, FileQuestion } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { getAttention } from "@/lib/admin-attention";
import { getLearnerCounts, getNewestLearners } from "@/lib/admin-learners";
import { getDashboardStats } from "@/lib/data";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";

const panelClass =
  "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const [stats, attention, learners, { week, newest }] = await Promise.all([
    getDashboardStats(),
    getAttention(),
    getLearnerCounts(true),
    getNewestLearners(),
  ]);

  const progress = [
    { label: "Active in the last 14 days", value: learners.active, href: "/admin/learners?show=active" },
    { label: "Gone quiet", value: learners.quiet, href: "/admin/learners?show=quiet" },
    { label: "Not started", value: learners.not_started, href: "/admin/learners?show=not_started" },
    { label: "Waiting for a mentor", value: learners.waiting, href: "/admin/learners?show=waiting" },
    { label: "Total", value: learners.all, href: "/admin/learners" },
  ];

  const cards = [
    { label: "Topics", value: stats.topics, icon: BookOpen, color: "bg-primary-100 dark:bg-primary-900/30 text-primary-600" },
    { label: "Learning Paths", value: stats.paths, icon: Route, color: "bg-accent-100 dark:bg-accent-900/30 text-accent-600" },
    { label: "Modules", value: stats.modules, icon: Layers, color: "bg-sky-100 dark:bg-sky-900/30 text-sky-600" },
    { label: "Lessons", value: stats.lessons, icon: GraduationCap, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600" },
    { label: "Quizzes", value: stats.quizzes, icon: FileQuestion, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600" },
    { label: "Users", value: stats.users, icon: Users, color: "bg-violet-100 dark:bg-violet-900/30 text-violet-600" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
        Dashboard
      </h1>

      <section
        aria-labelledby="attention-title"
        className={`mb-6 rounded-xl border p-5 ${
          attention.length > 0
            ? "border-amber-200 dark:border-amber-800/40 bg-amber-50 dark:bg-amber-900/10"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        }`}
      >
        <h2 id="attention-title" className="text-base font-semibold text-slate-900 dark:text-white">
          Needs your attention
        </h2>
        {attention.length > 0 ? (
          <ul className="mt-2 space-y-1 text-sm">
            {attention.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="text-primary-700 dark:text-primary-400 underline underline-offset-2 decoration-slate-300 dark:decoration-slate-600 hover:decoration-current">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Nothing is waiting right now.</p>
        )}
      </section>

      <div className="mb-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section aria-labelledby="progress-title" className={panelClass}>
          <h2 id="progress-title" className="text-base font-semibold text-slate-900 dark:text-white">
            New Muslims
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {progress.map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-4">
                <Link href={row.href} className="text-primary-700 dark:text-primary-400 underline underline-offset-2 decoration-slate-300 dark:decoration-slate-600 hover:decoration-current">
                  {row.label}
                </Link>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{row.value}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="newest-title" className={panelClass}>
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="newest-title" className="text-base font-semibold text-slate-900 dark:text-white">
              Newest registrations
            </h2>
            <span className="text-sm text-slate-500 dark:text-slate-400">{week} in the last 7 days</span>
          </div>
          {newest.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No one has registered yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {newest.map((person) => (
                <li key={person.id} className="flex items-center justify-between gap-4">
                  <Link
                    href={`/admin/users/${person.id}`}
                    className="min-w-0 truncate text-primary-700 dark:text-primary-400 underline underline-offset-2 decoration-slate-300 dark:decoration-slate-600 hover:decoration-current"
                  >
                    {person.name}
                  </Link>
                  <span className="shrink-0 text-slate-500 dark:text-slate-400">
                    {new Date(person.joinedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Analytics
        </h2>
        <AnalyticsCharts />
      </div>
    </div>
  );
}
