import { getComments } from "@/lib/actions/comment.actions";
import { CommentThread } from "./CommentThread";
import { MessageSquare } from "lucide-react";

interface CommentSectionProps {
  postId: string;
}

export async function CommentSection({ postId }: CommentSectionProps) {
  const comments = await getComments(postId);
  const total = comments.reduce(
    (sum, c) => sum + 1 + (c.replies?.length ?? 0),
    0
  );

  return (
    <section className="mt-12">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="w-5 h-5 text-[#888899]" />
        <h2 className="text-lg font-semibold text-white">
          {total} Comment{total !== 1 ? "s" : ""}
        </h2>
      </div>

      <CommentThread postId={postId} initialComments={comments} />
    </section>
  );
}
