import Link from "next/link";

interface FilterTabsProps {
  label: string;
  tabs: Array<{ href: string; label: string; active: boolean }>;
}

export function FilterTabs({ label, tabs }: FilterTabsProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2 text-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={`px-3 py-2 rounded-lg border ${
            tab.active
              ? "border-primary-500 text-primary-700 dark:text-primary-400 font-medium"
              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
