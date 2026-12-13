import { NextResponse } from "next/server";
import { noticesFor, unreadMessages } from "@/lib/comunidad";
import { publicReader, readerFrom } from "@/lib/lector-request";

export async function GET(request: Request) {
  const user = await readerFrom(request);
  if (!user) return NextResponse.json({ user: null, notices: [], unread: 0 });
  const notices = await noticesFor(user.id);
  const unread = await unreadMessages(user.id);
  return NextResponse.json({
    user: publicReader(user),
    notices: notices.map((notice) => ({
      id: notice.id,
      title: notice.title,
      publicationId: notice.publicationId,
      createdAt: notice.createdAt,
    })),
    unread,
  });
}
