import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, Tag, LayoutDashboard, Zap, LogOut } from "lucide-react";
import { signOut } from "@/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/signin");
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-white/[0.06] bg-white/[0.02] flex flex-col">
        {/* Logo */}
        <div className="h-14 px-4 flex items-center border-b border-white/[0.06]">
          <Link href="/feed" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" fill="white" />
            </div>
            <span className="text-sm font-bold gradient-text">Admin</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          <AdminNavItem href="/admin" icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" />
          <AdminNavItem href="/admin/posts" icon={<FileText className="w-4 h-4" />} label="Posts" />
          <AdminNavItem href="/admin/tags" icon={<Tag className="w-4 h-4" />} label="Tags" />
        </nav>

        {/* Sign out */}
        <div className="p-3 border-t border-white/[0.06]">
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/feed" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#888899] hover:text-red-400 hover:bg-white/[0.04] rounded-lg transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

function AdminNavItem({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#888899] hover:text-white hover:bg-white/[0.06] rounded-lg transition-all"
    >
      {icon}
      {label}
    </Link>
  );
}
