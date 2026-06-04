import Link from "next/link";
import { Bell } from "lucide-react";

export default function AppHeader({
  title,
  subtitle,
  showBell = false
}: {
  title: string;
  subtitle?: string;
  showBell?: boolean;
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="heading-lg break-safe">{title}</h1>
        {subtitle ? <p className="mt-2 break-safe text-sm text-readable">{subtitle}</p> : null}
      </div>
      {showBell ? (
        <Link href="/notifications" className="rounded-2xl bg-white p-3 text-black">
          <Bell size={18} />
        </Link>
      ) : null}
    </header>
  );
}
