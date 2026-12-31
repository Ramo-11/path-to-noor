import { NextResponse } from "next/server";
import { requireAdmin, isAdminSession } from "@/lib/admin-auth";
import { getAttention } from "@/lib/admin-attention";

export async function GET() {
  const auth = await requireAdmin();
  if (!isAdminSession(auth)) return auth;

  try {
    const badges: Record<string, number> = {};
    for (const item of await getAttention()) {
      const page = item.href.split("?")[0];
      badges[page] = (badges[page] ?? 0) + item.count;
    }
    return NextResponse.json({ data: { badges } });
  } catch (error) {
    console.error("[API] GET /admin/attention error:", error);
    return NextResponse.json({ error: "Failed to load counts" }, { status: 500 });
  }
}
