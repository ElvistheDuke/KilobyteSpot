export const dynamic = "force-dynamic";

import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminPostById } from "@/lib/actions/post.actions";
import { PostEditor } from "@/components/admin/PostEditor";

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = { title: "Edit Post — Admin" };

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const post = await getAdminPostById(id);
  if (!post) notFound();

  return (
    <PostEditor
      postId={post._id}
      initialData={{
        title: post.title,
        excerpt: post.excerpt,
        coverImage: post.coverImage,
        blocks: post.blocks as unknown[],
        tags: post.tags,
        status: post.status,
        xpReward: post.xpReward,
        aiSummary: post.aiSummary,
      }}
    />
  );
}
