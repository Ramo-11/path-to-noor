import "server-only";
import { connectDB } from "@/db/connection";
import { LaunchInfo as LaunchInfoModel, LAUNCH_INFO_ID } from "@/db/models/LaunchInfo";
import { DEFAULT_LAUNCH_INFO, type LaunchInfo, type LocaleText } from "@/lib/launch-info-types";

function text(value?: Partial<LocaleText> | null): LocaleText {
  return { en: value?.en ?? "", ar: value?.ar ?? "", es: value?.es ?? "" };
}

export async function getLaunchInfo(): Promise<LaunchInfo> {
  await connectDB();
  const doc = await LaunchInfoModel.findOne({ _id: LAUNCH_INFO_ID, kind: "launch-info" }).lean();
  if (!doc) return DEFAULT_LAUNCH_INFO;
  const base = DEFAULT_LAUNCH_INFO.sundayClass;
  return {
    sundayClass: {
      startTime: doc.sundayClass?.startTime ?? base.startTime,
      durationMinutes: doc.sundayClass?.durationMinutes ?? base.durationMinutes,
      timeZone: doc.sundayClass?.timeZone ?? base.timeZone,
      joinUrl: doc.sundayClass?.joinUrl ?? "",
      place: doc.sundayClass?.place ?? "",
      note: text(doc.sundayClass?.note),
    },
    kit: { open: doc.kit?.open ?? true, note: text(doc.kit?.note) },
  };
}

export async function getPublicLaunchInfo(): Promise<LaunchInfo> {
  try {
    return await getLaunchInfo();
  } catch (error) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("[launch-info] not available during the build, using defaults:", error);
    return DEFAULT_LAUNCH_INFO;
  }
}

export async function saveLaunchInfo(info: LaunchInfo, adminId: string): Promise<void> {
  await connectDB();
  await LaunchInfoModel.updateOne(
    { _id: LAUNCH_INFO_ID, kind: "launch-info" },
    { $set: { sundayClass: info.sundayClass, kit: info.kit, updatedBy: adminId } },
    { upsert: true }
  );
}
