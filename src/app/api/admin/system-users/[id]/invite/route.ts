import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin, isAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { User } from "@/db/models/User";
import { INVITE_PENDING, isValidId, issueAdminInvite } from "../../../users/_lib/shared";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdmin();
  if (!isAdminSession(auth)) return auth;

  try {
    const { id } = await params;
    if (!isValidId(id)) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await connectDB();
    const user = await User.findOne({
      _id: id,
      role: { $in: ["admin", "super_admin"] },
      isActive: true,
      ...INVITE_PENDING,
    })
      .select("email name emailNotices")
      .lean();
    if (!user) {
      return NextResponse.json(
        { error: "This person is not waiting on an invitation." },
        { status: 409 }
      );
    }

    const sent = await issueAdminInvite(id, user.email, user.name, Boolean(user.emailNotices));
    if (!sent) {
      return NextResponse.json(
        { error: "The email could not be sent. Please try again in a moment." },
        { status: 502 }
      );
    }
    return NextResponse.json({ data: { emailSent: true } });
  } catch (error) {
    console.error("[API] POST /admin/system-users/[id]/invite error:", error);
    return NextResponse.json({ error: "Failed to send the invitation" }, { status: 500 });
  }
}
