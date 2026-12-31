import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, isAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { ContactMessage, MESSAGE_STATUSES } from "@/db/models/ContactMessage";

type Ctx = { params: Promise<{ id: string }> };

const idSchema = z.string().regex(/^[0-9a-fA-F]{24}$/);
const updateSchema = z.object({ status: z.enum(MESSAGE_STATUSES) }).strict();

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  try {
    const id = idSchema.safeParse((await params).id);
    const body = updateSchema.safeParse(await request.json().catch(() => null));
    if (!id.success || !body.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    await connectDB();
    const update =
      body.data.status === "answered"
        ? {
            $set: {
              status: "answered",
              answeredAt: new Date(),
              answeredBy: auth.user.name || auth.user.email || "Admin",
            },
          }
        : { $set: { status: "open" }, $unset: { answeredAt: 1, answeredBy: 1 } };
    const result = await ContactMessage.updateOne({ _id: id.data, kind: "message" }, update);
    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Message updated" });
  } catch (error) {
    console.error("[API] PATCH /admin/messages/[id] error:", error);
    return NextResponse.json({ error: "Failed to update the message" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  try {
    const id = idSchema.safeParse((await params).id);
    if (!id.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    await connectDB();
    const result = await ContactMessage.deleteOne({ _id: id.data, kind: "message" });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Message deleted" });
  } catch (error) {
    console.error("[API] DELETE /admin/messages/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete the message" }, { status: 500 });
  }
}
