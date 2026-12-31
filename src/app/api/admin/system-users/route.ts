import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin, isAdminSession } from "@/lib/admin-auth";
import { connectDB } from "@/db/connection";
import { User } from "@/db/models/User";
import { createSystemUserSchema } from "@/lib/validations";
import { issueAdminInvite } from "../users/_lib/shared";

export async function POST(request: NextRequest) {
  const auth = await requireSuperAdmin();
  if (!isAdminSession(auth)) return auth;

  try {
    const parsed = createSystemUserSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid system user data" },
        { status: 400 }
      );
    }
    const { name, email, role, emailNotices, promoteExisting } = parsed.data;

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== "user") {
        return NextResponse.json({ error: "This person is already an admin" }, { status: 409 });
      }
      if (!existing.isActive) {
        return NextResponse.json(
          { error: "This person has an account, but it is turned off. Turn it on in Users first." },
          { status: 409 }
        );
      }
      // Anyone can register an address they do not own, so an unconfirmed account
      // may belong to someone else and must never become an admin.
      if (!existing.emailVerified) {
        return NextResponse.json(
          { error: "This person has an account but has not confirmed their email yet. They need to confirm it first." },
          { status: 409 }
        );
      }
      if (!promoteExisting) {
        return NextResponse.json(
          {
            error: "This person already has an account",
            code: "existing_account",
            data: { name: existing.name },
          },
          { status: 409 }
        );
      }
      const promoted = await User.findOneAndUpdate(
        { _id: existing._id, role: "user", isActive: true, emailVerified: { $ne: null } },
        { $set: { role, emailNotices } },
        { new: true, runValidators: true }
      ).select("name email role isActive");
      if (!promoted) {
        return NextResponse.json(
          { error: "This account just changed. Please try again." },
          { status: 409 }
        );
      }
      return NextResponse.json({ data: promoted, promoted: true });
    }

    const user = await User.create({
      name,
      email,
      role,
      isActive: true,
      preferredLanguage: "en",
      emailNotices,
    });

    const emailSent = await issueAdminInvite(user._id.toString(), email, name, emailNotices);

    return NextResponse.json(
      {
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
        emailSent,
      },
      { status: 201 }
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }
    console.error("[API] POST /admin/system-users error:", error);
    return NextResponse.json(
      { error: "Failed to create system user" },
      { status: 500 }
    );
  }
}
