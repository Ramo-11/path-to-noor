import { CalendarDays } from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getLaunchInfo } from "@/lib/launch-info";
import type { LaunchInfo } from "@/lib/launch-info-types";
import { LaunchInfoForm } from "./LaunchInfoForm";

export const dynamic = "force-dynamic";

export default async function SundayClassAdminPage() {
  await requireAdminPage();

  let info: LaunchInfo | null = null;
  try {
    info = await getLaunchInfo();
  } catch (error) {
    console.error("[admin/sunday-class] could not load:", error);
  }

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title="Sunday Class and Kit"
        description="What visitors see on the Sunday class and welcome kit pages"
        icon={CalendarDays}
      />
      {info ? (
        <LaunchInfoForm initial={info} timeZones={Intl.supportedValuesOf("timeZone")} />
      ) : (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
          The saved details could not be loaded. Reload the page to try again.
        </div>
      )}
    </div>
  );
}
