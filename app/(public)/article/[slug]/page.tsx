import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/actions/post.actions";
import { ImmersiveReader } from "@/components/reader/ImmersiveReader";
import { BlockRenderer } from "@/components/reader/BlockRenderer";
import { IBlock } from "@/lib/db/models/Post";
import { CommentSection } from "@/components/comments/CommentSection";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post Not Found" };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <ImmersiveReader post={post}>
      <BlockRenderer blocks={post.blocks as IBlock[]} />
      <CommentSection postId={post._id} />
    </ImmersiveReader>
  );
}
