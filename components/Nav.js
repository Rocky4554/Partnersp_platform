"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Domains", icon: "🌐" },
  { href: "/orders", label: "Orders", icon: "📦" },
  { href: "/events", label: "Events", icon: "⚡" },
  { href: "/webhooks", label: "Webhooks", icon: "🔔" },
  { href: "/buyer-erasure", label: "Buyer Erasure", icon: "🗑️" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <aside className="w-56 bg-slate-900 text-slate-100 flex flex-col shrink-0">
      <div className="px-5 py-5 border-b border-slate-700">
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-1">Partner App</div>
        <div className="font-bold text-white text-lg leading-tight">Name.ai Tester</div>
        <div className="mt-1 text-xs text-slate-400">Sandbox Mode</div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(({ href, label, icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 border-t border-slate-700 text-xs text-slate-500">
        <div>Partner testing app</div>
        <div className="mt-1">HMAC-signed requests</div>
      </div>
    </aside>
  );
}
