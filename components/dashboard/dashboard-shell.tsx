"use client"

import {
  BookOpen,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Settings,
  Sun,
  UserRound,
  UsersRound,
  X,
} from "lucide-react"
import { Avatar } from "@base-ui/react/avatar"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTheme } from "next-themes"
import * as React from "react"
import { useAuth } from "@/hooks/use-auth"
import { authClient } from "@/lib/auth-client"
import type { DashboardRole, DashboardUser } from "@/lib/dashboard-access"
import { cn } from "@/lib/utils"

type DashboardLink = {
  label: string
  href: string
  icon: typeof LayoutDashboard
}

type DashboardNavigation = {
  main: DashboardLink[]
  preferences: DashboardLink[]
}

const NAVIGATION: Record<DashboardRole, DashboardNavigation> = {
  student: {
    main: [
      { label: "Overview", href: "/dashboard/students", icon: LayoutDashboard },
      {
        label: "My Applications",
        href: "/dashboard/students/my-applications",
        icon: FileText,
      },
      {
        label: "Saved Tuitions",
        href: "/dashboard/students/saved-tuitions",
        icon: BookOpen,
      },
    ],
    preferences: [
      { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
    ],
  },
  tutor: {
    main: [
      { label: "Overview", href: "/dashboard/tutor", icon: LayoutDashboard },
      {
        label: "Post Tuition",
        href: "/dashboard/tutor/post-tuition",
        icon: PlusCircle,
      },
      {
        label: "My Tuitions",
        href: "/dashboard/tutor/my-tuitions",
        icon: BookOpen,
      },
      {
        label: "Applicants",
        href: "/dashboard/tutor/applicants",
        icon: UsersRound,
      },
    ],
    preferences: [
      { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
    ],
  },
  admin: {
    main: [
      { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
      { label: "Users", href: "/dashboard/admin/users", icon: UsersRound },
      {
        label: "Tuitions",
        href: "/dashboard/admin/tuitions",
        icon: GraduationCap,
      },
      {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: CreditCard,
      },
    ],
    preferences: [
      { label: "Update Profile", href: "/dashboard/profile", icon: Settings },
    ],
  },
}

const ROLE_STYLES: Record<DashboardRole, string> = {
  student: "bg-blue-50 text-blue-700 ring-blue-100",
  tutor: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  admin: "bg-violet-50 text-violet-700 ring-violet-100",
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  )
}

function UserAvatar({
  name,
  image,
  small = false,
}: {
  name: string
  image?: string | null
  small?: boolean
}) {
  return (
    <Avatar.Root
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-semibold text-primary-foreground",
        small ? "size-9 text-xs" : "size-10 text-sm"
      )}
    >
      {image ? (
        <Avatar.Image src={image} alt="" className="size-full object-cover" />
      ) : null}
      <Avatar.Fallback aria-hidden className="text-inherit">
        {initials(name)}
      </Avatar.Fallback>
    </Avatar.Root>
  )
}

function RoleBadge({ role }: { role: DashboardRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ring-1 ring-inset",
        ROLE_STYLES[role]
      )}
    >
      <UserRound aria-hidden className="size-3" />
      {role}
    </span>
  )
}

function PlanBadge({ plan }: { plan: "free" | "pro" }) {
  return (
    <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-100 ring-inset">
      {plan.toUpperCase()}
    </span>
  )
}

function DashboardThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground"
    >
      {isDark ? (
        <Sun aria-hidden className="size-4" />
      ) : (
        <Moon aria-hidden className="size-4" />
      )}
    </button>
  )
}

function SidebarLinks({
  links,
  pathname,
  collapsed,
  onNavigate,
}: {
  links: DashboardLink[]
  pathname: string
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <ul className="space-y-1">
      {links.map(({ label, href, icon: Icon }) => {
        const roleHome = /^\/dashboard\/(students|tutor|admin)$/.test(href)
        const active =
          pathname === href ||
          (!roleHome &&
            href !== "/dashboard/profile" &&
            pathname.startsWith(`${href}/`))

        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                collapsed && "justify-center px-0",
                active
                  ? "bg-accent text-accent-foreground after:absolute after:top-2 after:right-0 after:bottom-2 after:w-0.5 after:rounded-full after:bg-primary"
                  : "text-foreground/70 hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-[18px] shrink-0",
                  active
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              {!collapsed ? <span>{label}</span> : null}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Sidebar({
  user,
  pathname,
  collapsed,
  onToggleCollapsed,
  onSignOut,
  onNavigate,
  mobile = false,
}: {
  user: DashboardUser
  pathname: string
  collapsed: boolean
  onToggleCollapsed: () => void
  onSignOut: () => void
  onNavigate?: () => void
  mobile?: boolean
}) {
  const sections = NAVIGATION[user.role]

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 shrink-0 items-center border-b border-border px-4">
        <Link
          href="/"
          aria-label="MentorLagbe home"
          onClick={onNavigate}
          className={cn(
            "flex shrink-0 items-center gap-2.5",
            collapsed && !mobile && "justify-center"
          )}
        >
          <Image
            src="/logo-mark.png"
            alt="MentorLagbe logo"
            width={121}
            height={109}
            priority
            className="brand-logo-mark h-9 w-auto"
          />
          {!collapsed || mobile ? (
            <span className="text-lg font-bold tracking-tight">
              <span className="text-foreground">Mentor</span>
              <span className="text-primary">Lagbe</span>
            </span>
          ) : null}
        </Link>
      </div>
      <div
        className={cn(
          "mx-2.5 mt-3 flex min-h-[82px] shrink-0 items-center rounded-2xl border border-border/70 bg-muted/35",
          collapsed && !mobile ? "justify-center px-2" : "gap-3 px-3"
        )}
      >
        <UserAvatar name={user.name} image={user.image} />
        {!collapsed || mobile ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <RoleBadge role={user.role} />
              {user.role === "tutor" ? <PlanBadge plan={user.plan} /> : null}
            </div>
          </div>
        ) : null}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-2.5 py-5">
        <section>
          <h2
            className={cn(
              "mb-2 px-3 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase",
              collapsed && !mobile && "sr-only"
            )}
          >
            Main Menu
          </h2>
          <SidebarLinks
            links={sections.main}
            pathname={pathname}
            collapsed={collapsed && !mobile}
            onNavigate={onNavigate}
          />
        </section>

        <section>
          <h2
            className={cn(
              "mb-2 px-3 text-[10px] font-semibold tracking-[0.12em] text-slate-400 uppercase",
              collapsed && !mobile && "sr-only"
            )}
          >
            Preferences
          </h2>
          <SidebarLinks
            links={sections.preferences}
            pathname={pathname}
            collapsed={collapsed && !mobile}
            onNavigate={onNavigate}
          />
        </section>
      </nav>

      <div
        className={cn(
          "flex shrink-0 items-center border-t border-border p-2.5",
          collapsed && !mobile ? "flex-col gap-1" : "justify-between gap-2"
        )}
      >
        <button
          type="button"
          onClick={onSignOut}
          title={collapsed && !mobile ? "Sign out" : undefined}
          className={cn(
            "flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50",
            collapsed && !mobile && "w-full justify-center px-0"
          )}
        >
          <LogOut aria-hidden className="size-[18px] shrink-0" />
          {!collapsed || mobile ? <span>Sign Out</span> : null}
        </button>
        {!mobile ? (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>
        ) : null}
      </div>
    </div>
  )
}

function DashboardToast({
  notice,
  onDismiss,
}: {
  notice: string | null
  onDismiss: () => void
}) {
  if (!notice) return null

  const message =
    notice === "role-access-denied"
      ? "That page is only available to a different account role. You’re back in your dashboard."
      : notice

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-[70] flex max-w-sm items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground shadow-xl shadow-foreground/10"
    >
      <span className="mt-0.5 size-2 shrink-0 rounded-full bg-emerald-500" />
      <p className="flex-1 leading-5">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user: sessionUser } = useAuth()
  const activeUser = sessionUser ? { ...user, ...sessionUser } : user
  const [collapsed, setCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [localNotice, setLocalNotice] = React.useState<string | null>(null)
  const queryNotice = searchParams.get("notice")
  const notice = localNotice ?? queryNotice
  const navigation = NAVIGATION[activeUser.role]
  const currentLink = [...navigation.main, ...navigation.preferences].find(
    ({ href }) => href === pathname
  )
  const pageTitle =
    currentLink?.label ??
    pathname.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") ??
    "Dashboard"

  React.useEffect(() => {
    if (!mobileOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false)
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [mobileOpen])

  async function handleSignOut() {
    try {
      const { error } = await authClient.signOut()
      if (error) {
        setLocalNotice(error.message || "Could not sign out. Please try again.")
        return
      }
      router.replace("/sign-in")
      router.refresh()
    } catch {
      setLocalNotice("Could not sign out. Please try again.")
    }
  }

  function dismissNotice() {
    setLocalNotice(null)
    if (queryNotice) {
      router.replace(pathname, { scroll: false })
    }
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex",
          collapsed ? "w-[76px]" : "w-[244px]"
        )}
      >
        <Sidebar
          user={activeUser}
          pathname={pathname}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((value) => !value)}
          onSignOut={handleSignOut}
        />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />
          <aside className="absolute inset-y-0 left-0 w-[min(84vw,300px)] shadow-2xl">
            <Sidebar
              user={activeUser}
              pathname={pathname}
              collapsed={false}
              onToggleCollapsed={() => undefined}
              onSignOut={handleSignOut}
              onNavigate={() => setMobileOpen(false)}
              mobile
            />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute top-6 right-3 flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="size-5" />
            </button>
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-8"
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard navigation"
              aria-expanded={mobileOpen}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground capitalize">
                {pageTitle}
              </p>
              {activeUser.role === "tutor" ||
              activeUser.role === "student" ? null : (
                <p className="hidden text-xs text-slate-500 sm:block">
                  Your tuition workspace
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <DashboardThemeToggle />
            <PlanBadge plan={user.plan} />
            <span className="hidden h-8 w-px bg-slate-200 sm:block" />
            <div className="min-w-0 text-right">
              <p className="max-w-20 truncate text-xs font-semibold text-foreground sm:max-w-40 sm:text-sm">
                {activeUser.name}
              </p>
              <p className="max-w-20 truncate text-[10px] text-muted-foreground capitalize sm:max-w-40 sm:text-xs">
                {activeUser.role}
              </p>
            </div>
            <UserAvatar name={activeUser.name} image={activeUser.image} small />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <DashboardToast notice={notice} onDismiss={dismissNotice} />
    </div>
  )
}
