import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth-config";
import { connectDB } from "@/db/connection";
import { User } from "@/db/models/User";
import { firstDaysBodySchema, toFirstDaysIds } from "@/lib/first-days";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "We could not read that request." }, { status: 400 });
  }

  const parsed = firstDaysBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "That step is not on the checklist." }, { status: 400 });
  }

  const { ids, done } = parsed.data;

  try {
    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.user.id,
      done ? { $addToSet: { firstDays: { $each: ids } } } : { $pull: { firstDays: { $in: ids } } },
      { new: true }
    )
      .select("firstDays")
      .lean();
    if (!user) {
      return NextResponse.json({ error: "We could not find your account." }, { status: 404 });
    }
    return NextResponse.json({ data: toFirstDaysIds(user.firstDays) });
  } catch (error) {
    console.error("[API] POST /user/first-days error:", error);
    return NextResponse.json(
      { error: "We could not save that. Please try again." },
      { status: 500 }
    );
  }
}
