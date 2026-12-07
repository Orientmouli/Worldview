import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUnseenStoryUpdates } from "@/lib/notifications";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ updates: [] });

  const updates = await getUnseenStoryUpdates(session.user.id);
  return NextResponse.json({ updates });
}
