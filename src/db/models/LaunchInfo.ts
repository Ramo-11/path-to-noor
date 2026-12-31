import mongoose, { Schema, Model } from "mongoose";
import type { LaunchInfo as LaunchInfoData } from "@/lib/launch-info-types";

export const LAUNCH_INFO_ID = "6954c0de0000000000000001";

export interface ILaunchInfo extends LaunchInfoData {
  _id: mongoose.Types.ObjectId;
  kind: "launch-info";
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const text = { type: String, default: "" };
const perLocale = { en: text, ar: text, es: text };

const LaunchInfoSchema = new Schema<ILaunchInfo>(
  {
    kind: { type: String, enum: ["launch-info"], required: true },
    sundayClass: {
      startTime: text,
      durationMinutes: { type: Number, default: 60 },
      timeZone: { type: String, default: "America/Indiana/Indianapolis" },
      joinUrl: text,
      place: text,
      note: perLocale,
    },
    kit: {
      open: { type: Boolean, default: true },
      note: perLocale,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: undefined },
  },
  { timestamps: true, collection: "mentorrequests", autoIndex: false }
);

export const LaunchInfo: Model<ILaunchInfo> =
  mongoose.models.LaunchInfo || mongoose.model<ILaunchInfo>("LaunchInfo", LaunchInfoSchema);
