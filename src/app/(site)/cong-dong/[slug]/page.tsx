import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getThread } from "@/lib/community-feed";
import { ablyEnabled } from "@/lib/ably";
import { PostCard } from "@/components/community/post-card";
import { notFoundMetadata } from "@/lib/metadata";
import { BreadcrumbTrail } from "@/components/site/breadcrumb-trail";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await prisma.thread.findUnique({
    where: { slug },
    select: { body: true, isHidden: true },
  });
  if (!t || t.isHidden) return notFoundMetadata;
  const text = t.body.replace(/\s+/g, " ").trim().slice(0, 70);
  return { title: `${text || "Bài viết"} · Cộng đồng` };
}

export default async function ThreadPermalinkPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const session = await auth();
  const currentUserId = session?.user?.id ?? null;
  const role = session?.user?.role;
  const isStaff = role === "admin" || role === "editor";

  const post = await getThread(slug, currentUserId);
  if (!post || (post.isHidden && !isStaff)) notFound();

  return (
    <div className="flex flex-1 flex-col">

      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
          <BreadcrumbTrail
            trail={[{ href: "/cong-dong", label: "Cộng đồng" }]}
            current="Bài viết"
            className="mb-5"
          />

          <PostCard
            post={post}
            currentUserId={currentUserId}
            isStaff={isStaff}
            isAuthed={!!currentUserId}
            realtimeEnabled={ablyEnabled()}
            showPlace
            defaultOpen
            repliesPreloaded
            deleteRedirectTo="/cong-dong"
          />
        </div>
      </main>

    </div>
  );
}
