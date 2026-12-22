import { ChevronsLeft, ChevronsRight } from "lucide-react"
import { Link } from "react-router"
import { UserAvatar } from "@/components/common/UserAvatar"
import { currentUser, firmProfile } from "@/demo/team"
import { isOverdue, tasks } from "@/demo/tasks"
import { footerNavItems, navGroups } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { Logo } from "./Logo"
import { SidebarNavItem } from "./SidebarNavItem"

interface SidebarProps {
  collapsed?: boolean
  onToggleCollapsed?: () => void
  onNavigate?: () => void
  className?: string
}

/** Deep navy sidebar shared by desktop (fixed) and mobile (inside a Sheet). */
export function SidebarContent({ collapsed, onToggleCollapsed, onNavigate, className }: SidebarProps) {
  const badges = { overdueTasks: tasks.filter((t) => isOverdue(t)).length }

  return (
    <div className={cn("flex h-full flex-col bg-sidebar text-sidebar-foreground", className)}>
      <div className={cn("flex h-16 shrink-0 items-center border-b border-sidebar-border", collapsed ? "justify-center px-2" : "px-5")}>
        <Link to="/dashboard" onClick={onNavigate} className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring" aria-label="CAWise home">
          <Logo collapsed={collapsed} />
        </Link>
      </div>

      {!collapsed && (
        <div className="mx-3 mt-4 rounded-lg border border-sidebar-border bg-white/[0.03] px-3 py-2.5">
          <p className="truncate text-[12px] font-semibold text-white">{firmProfile.firmName}</p>
          <p className="text-[11px] text-sidebar-muted">
            FRN {firmProfile.frn} · {firmProfile.city}
          </p>
        </div>
      )}

      <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-sidebar-border" aria-hidden />
            ) : (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-[0.12em] text-sidebar-muted uppercase">{group.label}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <SidebarNavItem
                  key={item.to}
                  item={item}
                  collapsed={collapsed}
                  badge={item.badgeKey ? badges[item.badgeKey] : undefined}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-0.5 border-t border-sidebar-border px-3 py-3">
        {footerNavItems.map((item) => (
          <SidebarNavItem key={item.to} item={item} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
        {onToggleCollapsed && (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className={cn(
              "flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium text-sidebar-muted transition-colors hover:bg-sidebar-accent/70 hover:text-white",
              collapsed && "justify-center px-0",
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronsRight className="size-[18px]" /> : <ChevronsLeft className="size-[18px]" />}
            {!collapsed && "Collapse"}
          </button>
        )}
      </div>

      <div className={cn("flex shrink-0 items-center gap-3 border-t border-sidebar-border px-4 py-3", collapsed && "justify-center px-2")}>
        <UserAvatar name={currentUser.name} className="ring-2 ring-sidebar-accent" />
        {!collapsed && (
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-[11px] text-sidebar-muted">{currentUser.designation} · Admin</p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar({ collapsed, onToggleCollapsed }: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden border-r border-sidebar-border transition-[width] duration-200 lg:block",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <SidebarContent collapsed={collapsed} onToggleCollapsed={onToggleCollapsed} />
    </aside>
  )
}
