import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { isThemeColorValue } from "@/lib/theme-colors";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const theme = body?.theme;
  if (!isThemeColorValue(theme)) {
    return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
  }

  await db.userProfile.update({
    where: { userId: session.user.id },
    data: { themeColor: theme },
  });

  return NextResponse.json({ ok: true });
}
