"use client";

import { useState, memo, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import {
  Activity,
  BarChart3,
  BookOpenText,
  CalendarCheck,
  ChevronRight,
  ClipboardList,
  Flag,
  GitMerge,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquareHeart,
  PackageOpen,
  ScrollText,
  Settings2,
  ShieldAlert,
  SmilePlus,
  Stethoscope,
  StickyNote,
  Target,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { signOutAction } from "@/lib/auth/actions";
import type { AppUser } from "@/types";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageSelector } from "@/components/ui/language-selector";
import { EasterEgg } from "@/components/ui/easter-egg";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { NotificationCenter } from "@/components/ui/notification-center";
import { GlobalCommandSearch } from "@/components/ui/global-command-search";
import { GlobalFab } from "@/components/ui/global-fab";
import { PanicButton } from "@/components/dashboard/panic-button";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const navByRole = {
  student: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/mood", label: "Emotion", icon: SmilePlus },
    { href: "/student/planner", label: "Planner", icon: CalendarCheck },
    { href: "/student/habits", label: "Habits", icon: Target },
    { href: "/chat", label: "Chat", icon: MessageSquareHeart },
    { href: "/journal/voice", label: "Voice Journal", icon: BookOpenText },
    { href: "/student/reports", label: "Reports", icon: ScrollText },
    { href: "/student/opportunities", label: "Opportunities", icon: LifeBuoy },
    { href: "/student/placement", label: "Placement Score", icon: BarChart3 },
    { href: "/support/rooms", label: "Support Rooms", icon: Users },
    { href: "/student/settings", label: "Account Settings", icon: Settings2 },
  ],
  parent: [
    { href: "/parent", label: "Dashboard", icon: LayoutDashboard },
    { href: "/resources", label: "Campus Resources", icon: LifeBuoy },
    { href: "/chat", label: "Support Chat", icon: MessageSquareHeart },
  ],
  counselor: [
    { href: "/counselor", label: "Dashboard", icon: LayoutDashboard },
    { href: "/counselor/triage", label: "Triage Queue", icon: ClipboardList },
    { href: "/counselor/assessments", label: "Risk Assessments", icon: Stethoscope },
    { href: "/counselor/referrals", label: "Referrals", icon: GitMerge },
    { href: "/counselor/notes", label: "Follow-up Notes", icon: StickyNote },
    { href: "/counselor/flags", label: "Flag Review", icon: Flag },
    { href: "/counselor/appointments", label: "Appointments", icon: CalendarCheck },
  ],
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/tenant", label: "Tenant Settings", icon: Settings2 },
    { href: "/admin/population", label: "Population Health", icon: Activity },
    { href: "/admin/resources", label: "Resources", icon: PackageOpen },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/logs", label: "Safety Logs", icon: ScrollText },
    { href: "/admin/roles", label: "Role Management", icon: UserCog },
    { href: "/admin/settings", label: "Admin Settings", icon: Users },
  ],
};

const roleColor: Record<AppUser["role"], string> = {
  student: "from-blue-500/10 to-violet-500/20",
  parent: "from-indigo-500/10 to-blue-500/20",
  counselor: "from-emerald-500/10 to-teal-500/20",
  admin: "from-violet-500/10 to-fuchsia-500/20",
};

const sectionRoots = new Set(["/admin", "/dashboard", "/counselor", "/parent"]);

const SidebarItem = memo(({ item, isActive, onClick }: { item: any; isActive: boolean; onClick: () => void }) => {
  const Icon = item.icon;
  return (
    <Link
      href={item.href as Route}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-all ${
        isActive
          ? "bg-white text-[var(--foreground)] shadow-sm"
          : "text-[var(--muted)] hover:bg-white/70 hover:text-[var(--foreground)] hover:shadow-sm"
      }`}
    >
      <Icon className={`size-4 shrink-0 transition duration-300 group-hover:scale-110 ${isActive ? "text-[var(--brand)]" : "group-hover:text-[var(--brand)]"}`} />
      <span className="truncate">{item.label}</span>
      <ChevronRight className={`ml-auto size-3 transition-opacity ${isActive ? "opacity-40" : "opacity-0 group-hover:opacity-40"}`} />
    </Link>
  );
});

SidebarItem.displayName = "SidebarItem";

const SidebarContent = memo(({ user, pathname, onNavItemClick }: { user: AppUser; pathname: string; onNavItemClick: () => void }) => {
  const navItems = useMemo(() => navByRole[user.role], [user.role]);
  
  return (
    <>
      <div className={`mb-5 rounded-[24px] bg-gradient-to-br ${roleColor[user.role]} p-4`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">MindCampus</p>
          <span className="rounded-full border border-white/70 bg-white/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-strong)]">
            {user.role}
          </span>
        </div>
        <h2 className="mt-3 truncate text-lg font-semibold sm:text-xl">{user.name}</h2>
        <div className="mt-1 flex min-w-0 items-center gap-1.5">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          <p className="truncate text-sm text-[var(--muted)]">{user.institution}</p>
        </div>
      </div>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => (
          <SidebarItem 
            key={item.label} 
            item={item} 
            isActive={pathname === item.href || (!sectionRoots.has(item.href) && pathname.startsWith(`${item.href}/`))} 
            onClick={onNavItemClick} 
          />
        ))}
      </nav>

      <form action={signOutAction} className="mt-auto pt-6 pb-24">
        <button className="w-full rounded-2xl px-4 py-2 text-left text-sm text-[var(--muted)] transition-colors hover:bg-white/50 hover:text-[var(--foreground)]">
          Sign out
        </button>
      </form>
    </>
  );
});

SidebarContent.displayName = "SidebarContent";

export function AppShell({ user, children }: { user: AppUser; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  
  const toggleMobile = useCallback((open: boolean) => setMobileOpen(open), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  
  const navItems = useMemo(() => navByRole[user.role], [user.role]);

  return (
    <div className="relative flex min-h-[100dvh] overflow-x-hidden">
      <aside className="surface sticky top-4 m-4 mr-0 hidden h-[calc(100dvh-2rem)] w-64 shrink-0 flex-col overflow-y-auto rounded-[28px] border border-[var(--border)] p-5 lg:flex xl:w-72">
        <ErrorBoundary name="Sidebar">
          <SidebarContent user={user} pathname={pathname} onNavItemClick={() => {}} />
        </ErrorBoundary>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
              onClick={closeMobile}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="surface fixed left-0 top-0 z-50 flex h-full w-[min(22rem,calc(100vw-1rem))] flex-col overflow-y-auto border-r border-[var(--border)] p-5 lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="font-semibold text-[var(--foreground)]">Menu</span>
                <button
                  onClick={closeMobile}
                  className="rounded-xl p-1.5 transition-colors hover:bg-white/60"
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </button>
              </div>
              <ErrorBoundary name="MobileSidebar">
                <SidebarContent user={user} pathname={pathname} onNavItemClick={closeMobile} />
              </ErrorBoundary>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4 lg:p-6 lg:pl-6">
        <header className="surface sticky top-3 z-30 rounded-2xl border border-[var(--border)] bg-white/85 px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => toggleMobile(true)}
                className="flex-shrink-0 rounded-xl p-2 transition-colors hover:bg-white/70 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-xs capitalize text-[var(--muted)]">{user.role} dashboard</p>
                <h1 className="truncate text-base font-semibold text-[var(--foreground)] sm:text-lg">
                  Welcome back, {user.name.split(" ")[0]}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden md:flex items-center gap-2 mr-2 border-r pr-2 border-[var(--border)]">
                <Link href="/chat" className="text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] px-2">Chat</Link>
                <Link href="/student/opportunities" className="text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] px-2">Opportunities</Link>
                <Link href="/student/planner" className="text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] px-2">Planner</Link>
                <Link href="/student/reports" className="text-xs font-medium text-[var(--muted)] hover:text-[var(--foreground)] px-2">Reports</Link>
              </div>
              <GlobalCommandSearch items={navItems.map((item) => ({ href: item.href, label: item.label }))} />
              <LanguageSelector />
              <ThemeToggle />
              <NotificationCenter />
            </div>
          </div>
          <div className="mt-2">
            <ErrorBoundary name="Breadcrumbs">
              <Breadcrumbs />
            </ErrorBoundary>
          </div>
        </header>

        <main className="mx-auto mt-4 w-full max-w-[1600px] flex-1">
          <ErrorBoundary name="MainContent">
            {children}
          </ErrorBoundary>
        </main>
      </div>
      <EasterEgg />
      {user.role === "student" && <GlobalFab />}
      <div className="fixed bottom-6 left-6 z-50">
        <ErrorBoundary name="PanicButton">
          <PanicButton />
        </ErrorBoundary>
      </div>
    </div>
  );
}
