import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, isAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { HelpRequest } from "@/db/models/HelpRequest";
import { User } from "@/db/models/User";
import { sendMentorAssignmentEmail } from "@/lib/email";
import { helpRequestUpdateSchema } from "@/lib/help-request-schema";
import { isValidId } from "../../users/_lib/shared";

type Ctx = { params: Promise<{ id: string }> };

function refuse(error: string, message: string, status: number) {
  return NextResponse.json({ error, message }, { status });
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  const { id } = await params;
  const parsed = helpRequestUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!isValidId(id) || !parsed.success) {
    return refuse("invalid_input", "Check the form and try again.", 400);
  }
  const { updatedAt, status, adminNote, mentorId } = parsed.data;

  try {
    await connectDB();

    const current = await HelpRequest.findById(id).select("kind name mentorId").lean();
    if (!current) return refuse("not_found", "This request was deleted.", 404);

    const mentorChanged = mentorId !== undefined && mentorId !== (current.mentorId?.toString() ?? null);
    const mentor =
      mentorChanged && mentorId
        ? await User.findOne({ _id: mentorId, userType: "mentor", isActive: true })
            .select("name email")
            .lean()
        : null;
    if (mentorChanged && mentorId && (current.kind !== "mentor" || !mentor)) {
      return refuse("invalid_mentor", "Choose an active mentor.", 400);
    }

    const set: Record<string, unknown> = { handledBy: auth.user.id };
    if (status !== undefined) set.status = status;
    if (adminNote !== undefined) set.adminNote = adminNote;
    if (mentor) Object.assign(set, { mentorId, matchedAt: new Date() });

    const saved = await HelpRequest.findOneAndUpdate(
      { _id: id, updatedAt: new Date(updatedAt) },
      {
        $set: set,
        ...(mentorChanged && !mentorId ? { $unset: { mentorId: 1, matchedAt: 1 } } : {}),
      },
      { returnDocument: "after" }
    ).select("_id");
    if (!saved) {
      return refuse("changed", "Someone else just changed this request. It has been reloaded.", 409);
    }

    if (mentor) await sendMentorAssignmentEmail(mentor.email, mentor.name, current.name);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] PUT /admin/requests/[id] error:", error);
    return refuse("server_error", "The request could not be saved. Try again.", 500);
  }
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  const { id } = await params;
  if (!isValidId(id)) return refuse("not_found", "This request was deleted.", 404);

  try {
    await connectDB();
    await HelpRequest.findOneAndDelete({ _id: id });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] DELETE /admin/requests/[id] error:", error);
    return refuse("server_error", "The request could not be deleted. Try again.", 500);
  }
}
