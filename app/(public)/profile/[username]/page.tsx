import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getUserProfile, getUserAchievements, getReadingHistory } from "@/lib/actions/profile.actions";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { AchievementsGrid } from "@/components/profile/AchievementsGrid";
import { FeedCard } from "@/components/feed/FeedCard";
import { getXPProgress } from "@/lib/gamification/levels";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FollowButton } from "./FollowButton";
import { Calendar, Flame } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const profile = await getUserProfile(username);
  if (!profile) return { title: "Profile Not Found" };
  return { title: `@${username} — KilobyteSpot` };
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;

  const [profile, achievements, readHistory] = await Promise.all([
    getUserProfile(username),
    getUserProfile(username).then((p) =>
      p ? getUserAchievements(p._id) : []
    ),
    getUserProfile(username).then((p) =>
      p ? getReadingHistory(p._id) : []
    ),
  ]);

  if (!profile) notFound();

  const progress = getXPProgress(profile.xp);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="glass-card p-6 mb-6">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white/10">
            {profile.image ? (
              <Image
                src={profile.image}
                alt={profile.name}
                width={80}
                height={80}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center text-2xl font-bold text-white">
                {profile.name[0].toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <h1
                  className="text-xl font-bold text-white"
                  style={{ fontFamily: "var(--font-space-grotesk)" }}
                >
                  {profile.name}
                </h1>
                <p className="text-sm text-[#888899]">@{profile.username}</p>
              </div>
              <FollowButton
                targetUserId={profile._id}
                initialIsFollowing={profile.isFollowing ?? false}
              />
            </div>

            {profile.bio && (
              <p className="text-sm text-[#d0d0e8] mt-2">{profile.bio}</p>
            )}

            {/* Stats row */}
            <div className="flex items-center gap-4 flex-wrap mt-3">
              <LevelBadge level={profile.level} size="md" showTitle />

              <span className="flex items-center gap-1.5 text-xs text-amber-400">
                ⚡ {profile.xp.toLocaleString()} XP
              </span>

              {profile.streak > 0 && (
                <span className="flex items-center gap-1 text-xs text-orange-400">
                  <Flame className="w-3.5 h-3.5" />
                  {profile.streak}-day streak
                </span>
              )}

              <span className="text-xs text-[#888899]">
                {profile.followersCount} followers · {profile.followingCount} following
              </span>

              <span className="flex items-center gap-1 text-xs text-[#888899]">
                <Calendar className="w-3 h-3" />
                Joined {formatDate(profile.createdAt)}
              </span>
            </div>

            {/* XP Progress */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-[#888899] mb-1">
                <span>Lv.{progress.current.level} {progress.current.title}</span>
                {progress.next && (
                  <span>
                    {progress.xpInCurrentLevel} / {progress.xpNeededForNext} XP
                  </span>
                )}
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress.progressPercent}%`,
                    background: `linear-gradient(90deg, ${progress.current.color}, ${progress.current.color}cc)`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="achievements">
        <TabsList className="bg-white/[0.04] border border-white/[0.08] mb-6">
          <TabsTrigger value="achievements" className="text-sm">
            Achievements ({unlockedCount})
          </TabsTrigger>
          <TabsTrigger value="history" className="text-sm">
            Reading History ({readHistory.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="achievements">
          <AchievementsGrid achievements={achievements} />
        </TabsContent>

        <TabsContent value="history">
          {readHistory.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[#888899] text-sm">No articles read yet.</p>
              <Link
                href="/feed"
                className="mt-3 inline-block text-sm text-violet-400 hover:text-violet-300"
              >
                Go to feed →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {readHistory.map((post) => (
                <FeedCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
