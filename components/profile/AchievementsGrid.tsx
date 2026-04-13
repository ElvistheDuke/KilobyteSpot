import { RARITY_COLORS } from "@/lib/gamification/achievements";

interface Achievement {
  id: string;
  name: string;
  icon: string;
  desc: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  unlocked: boolean;
  unlockedAt?: string;
}

interface AchievementsGridProps {
  achievements: Achievement[];
}

export function AchievementsGrid({ achievements }: AchievementsGridProps) {
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <div className="space-y-6">
      {unlocked.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-[#888899] uppercase tracking-wider mb-3">
            Unlocked ({unlocked.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {unlocked.map((a) => (
              <div
                key={a.id}
                className="glass-card p-3 flex flex-col items-center text-center gap-2"
                style={{ borderColor: `${RARITY_COLORS[a.rarity]}30` }}
                title={a.desc}
              >
                <span className="text-3xl">{a.icon}</span>
                <div>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: RARITY_COLORS[a.rarity] }}
                  >
                    {a.name}
                  </p>
                  <p className="text-[10px] text-[#888899] mt-0.5">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {locked.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-[#888899] uppercase tracking-wider mb-3">
            Locked ({locked.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {locked.map((a) => (
              <div
                key={a.id}
                className="glass-card p-3 flex flex-col items-center text-center gap-2 opacity-40"
                title={a.desc}
              >
                <span className="text-3xl grayscale">{a.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-[#888899]">???</p>
                  <p className="text-[10px] text-[#888899]/60 mt-0.5">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
