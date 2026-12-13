"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ExternalLink,
  FileText,
  FolderTree,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Settings,
  Share2,
  Tags,
  UserCog,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { signOut } from "@/actions/auth";
import { cn, initials } from "@/lib/utils";
import type { SafeUser } from "@/lib/auth/session";
import { Seal } from "@/components/site/seal";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };
type NavGroup = { title: string; items: NavItem[] };

export function AdminSidebar({ user }: { user: SafeUser }) {
  const pathname = usePathname() || "/admin";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const groups: NavGroup[] = [
    {
      title: "Overview",
      items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
    },
    {
      title: "Content",
      items: [
        { href: "/admin/articles", label: "Articles", icon: FileText },
        { href: "/admin/categories", label: "Categories", icon: FolderTree },
        { href: "/admin/tags", label: "Tags", icon: Tags },
        { href: "/admin/books", label: "Books", icon: BookOpen },
        { href: "/admin/gallery", label: "Gallery", icon: Images },
      ],
    },
    {
      title: "Inbox",
      items: [
        { href: "/admin/comments", label: "Comments", icon: MessageSquare },
        { href: "/admin/messages", label: "Messages", icon: Mail },
        { href: "/admin/subscribers", label: "Subscribers", icon: UsersRound },
      ],
    },
    {
      title: "Site",
      items: [
        { href: "/admin/profile", label: "Author profile", icon: UserCog },
        { href: "/admin/settings", label: "Site settings", icon: Settings },
        { href: "/admin/social-links", label: "Social links", icon: Share2 },
      ],
    },
    ...(user.role === "ADMIN"
      ? [{ title: "System", items: [{ href: "/admin/users", label: "Users & roles", icon: Users }] }]
      : []),
  ];

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Administration" className="flex-1 overflow-y-auto px-3 py-5">
      {groups.map((group) => (
        <div key={group.title} className="mb-6">
          <p className="px-3 pb-2 font-ui text-[0.55rem] font-semibold uppercase tracking-[0.18em] text-[#8f927f]">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 border-l-2 px-3 py-2 font-ui text-[0.8rem] transition-colors",
                      active
                        ? "border-[#c07a7b] bg-[#f1eadb]/10 text-[#f5efe2]"
                        : "border-transparent text-[#c9c1b1] hover:bg-[#f1eadb]/[0.05] hover:text-[#f1eadb]",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const footer = (
    <div className="border-t border-[#f1eadb]/10 p-3">
      <div className="flex items-center gap-3 px-2 py-2">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f1eadb]/20 font-ui text-[0.68rem] text-[#f1eadb]">
          {initials(user.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-ui text-[0.76rem] text-[#f1eadb]">{user.name}</p>
          <p className="truncate font-ui text-[0.6rem] uppercase tracking-[0.1em] text-[#8f927f]">
            {user.role === "ADMIN" ? "Administrator" : "Editor"}
          </p>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <Link
          href="/bn"
          target="_blank"
          className="inline-flex items-center justify-center gap-1.5 border border-[#f1eadb]/15 px-2 py-2 font-ui text-[0.62rem] text-[#c9c1b1] transition-colors hover:border-[#f1eadb]/40 hover:text-[#f1eadb]"
        >
          <ExternalLink className="h-3 w-3" /> View site
        </Link>
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 border border-[#f1eadb]/15 px-2 py-2 font-ui text-[0.62rem] text-[#c9c1b1] transition-colors hover:border-[#c07a7b] hover:text-[#f1eadb]"
          >
            <LogOut className="h-3 w-3" /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-[#f1eadb]/10 bg-[#1f2119] px-4 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Seal className="h-8 w-8 text-[#c07a7b]" />
          <span className="font-heading text-[1rem] text-[#f1eadb]">Archive admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open administration menu"
          aria-expanded={open}
          className="inline-flex h-10 w-10 items-center justify-center text-[#f1eadb]"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </div>

      <aside className="sticky top-0 hidden h-screen w-[17rem] shrink-0 flex-col border-r border-[#f1eadb]/10 bg-[#1f2119] lg:flex">
        <Link href="/admin" className="flex items-center gap-3 border-b border-[#f1eadb]/10 px-5 py-5">
          <Seal className="h-9 w-9 text-[#c07a7b]" />
          <span>
            <span className="block font-heading text-[1.05rem] leading-tight text-[#f1eadb]">Archive admin</span>
            <span className="mt-1 block font-ui text-[0.52rem] uppercase tracking-[0.18em] text-[#8f927f]">
              Azizur Rahman Khan Asad
            </span>
          </span>
        </Link>
        {nav}
        {footer}
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 flex bg-black/45 transition-opacity duration-200 lg:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Administration menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        <div
          className={cn(
            "flex h-full w-[18rem] max-w-[85vw] flex-col bg-[#1f2119] transition-transform duration-250",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-[#f1eadb]/10 px-4 py-4">
            <Link href="/admin" className="flex items-center gap-2.5">
              <Seal className="h-8 w-8 text-[#c07a7b]" />
              <span className="font-heading text-[1rem] text-[#f1eadb]">Archive admin</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close administration menu"
              className="inline-flex h-9 w-9 items-center justify-center text-[#f1eadb]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
          {nav}
          {footer}
        </div>
      </div>
    </>
  );
}
