import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, isAdminSession } from "@/lib/admin-auth";
import { launchInfoSchema } from "@/lib/help-request-schema";
import { saveLaunchInfo } from "@/lib/launch-info";
import { routing } from "@/i18n/routing";

export async function PUT(request: NextRequest) {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  const parsed = launchInfoSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message]));
    return NextResponse.json(
      { error: "invalid_input", message: "Check the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  try {
    await saveLaunchInfo(parsed.data, auth.user.id);
    for (const locale of routing.locales) {
      revalidatePath(`/${locale}/sunday-class`);
      revalidatePath(`/${locale}/welcome-kit`);
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[API] PUT /admin/sunday-class error:", error);
    return NextResponse.json(
      { error: "server_error", message: "The changes could not be saved. Try again." },
      { status: 500 }
    );
  }
}
