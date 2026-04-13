import Link from "next/link";
import { Zap } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a12] px-4">
      {/* Logo */}
      <Link href="/feed" className="flex items-center gap-2 mb-10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" fill="white" />
        </div>
        <span
          className="text-lg font-bold tracking-tight"
          style={{ fontFamily: "var(--font-space-grotesk)" }}
        >
          <span className="gradient-text">Kilobyte</span>
          <span className="text-white/60">Spot</span>
        </span>
      </Link>

      {children}
    </div>
  );
}
