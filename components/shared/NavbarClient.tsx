"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Session } from "next-auth";
import { signOut } from "next-auth/react";
import { LogOut, User, Shield } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { XPBar } from "@/components/gamification/XPBar";
import { AchievementModal } from "@/components/gamification/AchievementModal";
import Link from "next/link";

interface NavbarClientProps {
  session: Session | null;
}

export function NavbarClient({ session }: NavbarClientProps) {
  const router = useRouter();

  if (!session?.user) {
    return (
      <Link
        href="/signin"
        className="text-sm font-medium px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white transition-colors"
      >
        Sign in
      </Link>
    );
  }

  const { user } = session;

  return (
    <div className="flex items-center gap-3">
      {/* XP Bar (desktop) */}
      <XPBar
        initialXP={user.xp ?? 0}
        initialLevel={user.level ?? 1}
        initialStreak={user.streak ?? 0}
      />

      {/* User avatar dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger
          className="relative w-8 h-8 rounded-full overflow-hidden border border-white/10 hover:border-violet-500/50 transition-colors focus:outline-none"
          aria-label="User menu"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "User"}
              fill
              className="object-cover"
              sizes="32px"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
              <span className="text-xs font-bold text-white">
                {(user.name ?? "U")[0].toUpperCase()}
              </span>
            </div>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-52 bg-[#0f0f1e] border-white/10"
        >
          <div className="px-3 py-2 border-b border-white/10">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-[#888899] truncate">@{user.username ?? "user"}</p>
          </div>

          <DropdownMenuItem
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => router.push(`/profile/${user.username ?? user.id}`)}
          >
            <User className="w-4 h-4" />
            Profile
          </DropdownMenuItem>

          {user.role === "admin" && (
            <>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                className="flex items-center gap-2 cursor-pointer text-violet-400"
                onClick={() => router.push("/admin")}
              >
                <Shield className="w-4 h-4" />
                Admin Panel
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuSeparator className="bg-white/10" />
          <DropdownMenuItem
            onClick={() => signOut({ callbackUrl: "/feed" })}
            className="flex items-center gap-2 text-red-400 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Achievement modal — global, lives here */}
      <AchievementModal />
    </div>
  );
}
