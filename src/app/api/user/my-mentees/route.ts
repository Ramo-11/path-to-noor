import { NextResponse } from "next/server";
import { auth } from "@/lib/auth-config";
import { connectDB } from "@/db/connection";
import { HelpRequest } from "@/db/models/HelpRequest";
import { MentorRequest } from "@/db/models/MentorRequest";
import { User } from "@/db/models/User";

interface MenteeRequest {
  revertId: { _id: { toString(): string }; name: string; email: string };
  message?: string;
  updatedAt: Date;
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const isMentor = await User.exists({ _id: session.user.id, userType: "mentor", isActive: true });
    if (!isMentor) return NextResponse.json({ data: [] });

    const [requests, visitors] = await Promise.all([
      MentorRequest.find({
        mentorId: session.user.id,
        status: "assigned",
      })
        .populate("revertId", "name email")
        .sort({ updatedAt: -1 })
        .lean(),
      HelpRequest.find({ kind: "mentor", mentorId: session.user.id })
        .select("name contact message matchedAt createdAt")
        .sort({ matchedAt: -1 })
        .lean(),
    ]);

    const mentees = (requests as unknown as MenteeRequest[])
      .filter((req) => req.revertId)
      .map((req) => ({
        _id: req.revertId._id.toString(),
        name: req.revertId.name,
        email: req.revertId.email,
        message: req.message || null,
        assignedAt: req.updatedAt,
      }));

    const visitorMentees = visitors.map((req) => ({
      _id: req._id.toString(),
      name: req.name,
      email: req.contact,
      message: req.message || null,
      assignedAt: req.matchedAt ?? req.createdAt,
    }));

    const data = [...mentees, ...visitorMentees].sort(
      (a, b) => b.assignedAt.getTime() - a.assignedAt.getTime()
    );

    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("[API] GET /user/my-mentees error:", error);
    return NextResponse.json(
      { error: "server_error" },
      { status: 500 }
    );
  }
}
