"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { followUser } from "@/lib/actions/follow.actions";
import { UserPlus, UserCheck } from "lucide-react";
import { toast } from "sonner";

interface FollowButtonProps {
  targetUserId: string;
  initialIsFollowing: boolean;
}

export function FollowButton({ targetUserId, initialIsFollowing }: FollowButtonProps) {
  const { data: session } = useSession();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  if (!session?.user) return null;
  if (session.user.id === targetUserId) return null;

  const handleToggle = async () => {
    setLoading(true);
    try {
      const { following } = await followUser(targetUserId);
      setIsFollowing(following);
      toast.success(following ? "Now following!" : "Unfollowed");
    } catch {
      toast.error("Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-lg transition-all disabled:opacity-50 ${
        isFollowing
          ? "bg-white/[0.08] text-[#888899] hover:bg-red-500/10 hover:text-red-400 border border-white/10"
          : "bg-violet-600 hover:bg-violet-500 text-white"
      }`}
    >
      {isFollowing ? (
        <>
          <UserCheck className="w-4 h-4" />
          Following
        </>
      ) : (
        <>
          <UserPlus className="w-4 h-4" />
          Follow
        </>
      )}
    </button>
  );
}
