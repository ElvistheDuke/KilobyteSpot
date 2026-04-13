"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { createComment, upvoteComment } from "@/lib/actions/comment.actions";
import { CommentWithUser } from "@/types";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { ThumbsUp, Reply, Loader2, Send } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useXPStore } from "@/lib/store/xp.store";

interface CommentThreadProps {
  postId: string;
  initialComments: CommentWithUser[];
}

export function CommentThread({ postId, initialComments }: CommentThreadProps) {
  const [comments, setComments] = useState(initialComments);
  const { data: session } = useSession();
  const { addXP } = useXPStore();
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      await createComment(postId, newComment.trim());
      addXP(20);
      setNewComment("");
      toast.success("+20 XP for commenting!");
      // Refresh comments by adding optimistically
      const tempComment: CommentWithUser = {
        _id: `temp-${Date.now()}`,
        content: newComment.trim(),
        parentId: null,
        upvotes: [],
        createdAt: new Date().toISOString(),
        user: {
          _id: session?.user?.id ?? "",
          name: session?.user?.name ?? "You",
          username: session?.user?.username ?? "you",
          image: session?.user?.image ?? undefined,
          level: session?.user?.level ?? 1,
        },
        replies: [],
      };
      setComments((prev) => [tempComment, ...prev]);
    } catch {
      toast.error("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* New comment form */}
      {session?.user ? (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-1">
            {session.user.image ? (
              <Image
                src={session.user.image}
                alt=""
                width={32}
                height={32}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-600 to-blue-500" />
            )}
          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts..."
              rows={2}
              maxLength={1000}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500/50 transition-colors resize-none"
            />
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-[#888899]">
                {newComment.length}/1000
              </span>
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="flex items-center gap-2 px-4 py-1.5 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Comment
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="glass-card p-4 text-center">
          <p className="text-sm text-[#888899]">
            <Link href="/signin" className="text-violet-400 hover:text-violet-300">
              Sign in
            </Link>{" "}
            to join the conversation
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentCard
            key={comment._id}
            comment={comment}
            postId={postId}
          />
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-[#888899] text-center py-8">
            No comments yet. Be the first!
          </p>
        )}
      </div>
    </div>
  );
}

function CommentCard({
  comment,
  postId,
  depth = 0,
}: {
  comment: CommentWithUser;
  postId: string;
  depth?: number;
}) {
  const { data: session } = useSession();
  const [upvotes, setUpvotes] = useState(comment.upvotes.length);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  const [replies, setReplies] = useState(comment.replies ?? []);

  const handleUpvote = async () => {
    if (!session?.user) return;
    const { upvotes: newCount } = await upvoteComment(comment._id);
    setUpvotes(newCount);
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || submittingReply) return;
    setSubmittingReply(true);
    try {
      await createComment(postId, replyText.trim(), comment._id);
      const tempReply: CommentWithUser = {
        _id: `temp-${Date.now()}`,
        content: replyText.trim(),
        parentId: comment._id,
        upvotes: [],
        createdAt: new Date().toISOString(),
        user: {
          _id: session?.user?.id ?? "",
          name: session?.user?.name ?? "You",
          username: session?.user?.username ?? "you",
          level: session?.user?.level ?? 1,
        },
        replies: [],
      };
      setReplies((prev) => [...prev, tempReply]);
      setReplyText("");
      setReplyOpen(false);
      toast.success("Reply posted!");
    } catch {
      toast.error("Failed to post reply");
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className={depth > 0 ? "ml-8 border-l border-white/[0.06] pl-4" : ""}>
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 mt-0.5">
          {comment.user.image ? (
            <Image
              src={comment.user.image}
              alt=""
              width={28}
              height={28}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-600 to-blue-500" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-medium text-white">
              {comment.user.name}
            </span>
            <LevelBadge level={comment.user.level} size="sm" />
            <span className="text-xs text-[#888899]">
              {timeAgo(comment.createdAt)}
            </span>
          </div>

          {/* Content */}
          <p className="text-sm text-[#d0d0e8] leading-relaxed mb-2">
            {comment.content}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleUpvote}
              disabled={!session?.user}
              className="flex items-center gap-1 text-xs text-[#888899] hover:text-violet-400 transition-colors disabled:opacity-50"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              {upvotes > 0 && upvotes}
            </button>

            {depth === 0 && session?.user && (
              <button
                onClick={() => setReplyOpen((s) => !s)}
                className="flex items-center gap-1 text-xs text-[#888899] hover:text-violet-400 transition-colors"
              >
                <Reply className="w-3.5 h-3.5" />
                Reply
              </button>
            )}
          </div>

          {/* Reply form */}
          {replyOpen && (
            <form onSubmit={handleReply} className="mt-3 flex gap-2">
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                maxLength={500}
                className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500/50"
              />
              <button
                type="submit"
                disabled={!replyText.trim() || submittingReply}
                className="px-3 py-2 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {submittingReply ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          )}

          {/* Nested replies */}
          {replies.map((reply) => (
            <CommentCard
              key={reply._id}
              comment={reply}
              postId={postId}
              depth={depth + 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
