"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Newspaper, Trophy, Upload, User } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/feed", label: "Feed", icon: Newspaper },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/leaderboard", label: "Top", icon: Trophy },
  { href: "/profile", label: "Profile", icon: User }
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-[430px] border-t border-zinc-800 bg-[#0d0d10]/95 backdrop-blur-xl">
      <div className="grid grid-cols-5 gap-1 px-2 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-2xl"
            >
              <div className={`rounded-2xl p-2 transition ${active ? "bg-white text-black shadow-soft" : "bg-zinc-800 text-zinc-300"}`}>
                <Icon size={20} />
              </div>
              <span className={`text-[10px] font-black ${active ? "text-white" : "text-zinc-400"}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
