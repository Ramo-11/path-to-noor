import mongoose, { Schema, Document, Model } from "mongoose";
import {
  CONTACT_METHODS,
  GENDERS,
  HELP_KINDS,
  HELP_STATUSES,
  KIT_ITEMS,
  SPEAK_WITH,
  type ContactMethod,
  type Gender,
  type HelpKind,
  type HelpStatus,
  type KitItem,
  type SpeakWith,
} from "@/lib/help-request-types";

export interface IHelpRequest extends Document {
  kind: HelpKind;
  status: HelpStatus;
  locale: "en" | "ar" | "es";
  name: string;
  contactMethod: ContactMethod;
  contact: string;
  speakWith?: SpeakWith;
  gender?: Gender;
  items?: KitItem[];
  readingLanguage?: string;
  city?: string;
  country?: string;
  address?: string;
  message?: string;
  mentorId?: mongoose.Types.ObjectId;
  matchedAt?: Date;
  adminNote?: string;
  handledBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const HelpRequestSchema = new Schema<IHelpRequest>(
  {
    kind: { type: String, enum: HELP_KINDS, required: true },
    status: { type: String, enum: HELP_STATUSES, default: "new" },
    locale: { type: String, enum: ["en", "ar", "es"], default: "en" },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    contactMethod: { type: String, enum: CONTACT_METHODS, required: true },
    contact: { type: String, required: true, trim: true, maxlength: 254 },
    speakWith: { type: String, enum: SPEAK_WITH, default: undefined },
    gender: { type: String, enum: GENDERS, default: undefined },
    items: { type: [{ type: String, enum: KIT_ITEMS }], default: undefined },
    readingLanguage: { type: String, maxlength: 60, default: undefined },
    city: { type: String, maxlength: 100, default: undefined },
    country: { type: String, maxlength: 100, default: undefined },
    address: { type: String, maxlength: 500, default: undefined },
    message: { type: String, maxlength: 2000, default: undefined },
    mentorId: { type: Schema.Types.ObjectId, ref: "User", default: undefined },
    matchedAt: { type: Date, default: undefined },
    adminNote: { type: String, maxlength: 2000, default: undefined },
    handledBy: { type: Schema.Types.ObjectId, ref: "User", default: undefined },
  },
  { timestamps: true, collection: "mentorrequests" }
);

HelpRequestSchema.index({ kind: 1, status: 1, createdAt: -1, _id: -1 });

HelpRequestSchema.pre(
  ["find", "findOne", "countDocuments", "updateMany", "findOneAndUpdate", "findOneAndDelete"],
  function () {
    if (this.getFilter().kind === undefined) this.where("kind").in([...HELP_KINDS]);
  }
);

export const HelpRequest: Model<IHelpRequest> =
  mongoose.models.HelpRequest || mongoose.model<IHelpRequest>("HelpRequest", HelpRequestSchema);
