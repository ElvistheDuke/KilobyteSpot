import Link from "next/link";
import { auth } from "@/auth";
import { Zap } from "lucide-react";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.06] bg-[#0a0a12]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/feed" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" fill="white" />
          </div>
          <span
            className="text-base font-bold tracking-tight"
            style={{ fontFamily: "var(--font-space-grotesk)" }}
          >
            <span className="gradient-text">Kilobyte</span>
            <span className="text-white/60">Spot</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            href="/feed"
            className="text-sm px-3 py-1.5 rounded-lg text-[#888899] hover:text-white hover:bg-white/[0.06] transition-all"
          >
            Feed
          </Link>
          <Link
            href="/tags"
            className="text-sm px-3 py-1.5 rounded-lg text-[#888899] hover:text-white hover:bg-white/[0.06] transition-all"
          >
            Topics
          </Link>
        </nav>

        {/* Right: XP bar + user menu */}
        <NavbarClient session={session} />
      </div>
    </header>
  );
}
