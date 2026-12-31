import mongoose, { Schema, Document, Model } from "mongoose";

export const MESSAGE_STATUSES = ["open", "answered"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

export interface IContactMessage extends Document {
  kind: "message";
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
  status: MessageStatus;
  answeredBy?: string;
  answeredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Shares the lessonreports collection because the database cluster is at its
// collection limit. Every query must filter on kind "message".
const ContactMessageSchema = new Schema<IContactMessage>(
  {
    kind: { type: String, enum: ["message"], default: "message", immutable: true },
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 254 },
    topic: { type: String, required: true },
    subject: { type: String, required: true, maxlength: 120 },
    message: { type: String, required: true, maxlength: 5000 },
    status: { type: String, enum: MESSAGE_STATUSES, default: "open" },
    answeredBy: { type: String, default: undefined },
    answeredAt: { type: Date, default: undefined },
  },
  { timestamps: true, collection: "lessonreports" }
);

export const ContactMessage: Model<IContactMessage> =
  mongoose.models.ContactMessage ||
  mongoose.model<IContactMessage>("ContactMessage", ContactMessageSchema);
