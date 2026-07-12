import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/applications", label: "Applications", icon: "📋" },
  { href: "/applications/new", label: "Add Application", icon: "➕" },
];

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-60 flex-col border-r border-neutral-200 bg-white px-4 py-6">
      <div className="mb-8 px-2">
        <h1 className="text-lg font-bold text-brand-700">🧭 Job Hunt Copilot</h1>
        <p className="text-xs text-neutral-500 mt-1">AI-powered application tracker</p>
      </div>
      <nav className="flex flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto px-2">
        <a
          href="/api/gmail/auth"
          className="block w-full text-center rounded-lg bg-brand-600 text-white text-sm font-medium py-2 hover:bg-brand-700 transition-colors"
        >
          Connect Gmail
        </a>
      </div>
    </aside>
  );
}
