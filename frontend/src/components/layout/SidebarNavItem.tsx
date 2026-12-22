import { NavLink } from "react-router"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { NavItem } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface SidebarNavItemProps {
  item: NavItem
  collapsed?: boolean
  badge?: number
  onNavigate?: () => void
}

export function SidebarNavItem({ item, collapsed, badge, onNavigate }: SidebarNavItemProps) {
  const Icon = item.icon
  const link = (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13px] font-medium text-sidebar-foreground transition-colors outline-none",
          "hover:bg-sidebar-accent/70 hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          collapsed && "justify-center px-0",
          isActive && "bg-sidebar-accent text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="absolute top-1.5 bottom-1.5 -left-3 w-1 rounded-r-full bg-sidebar-primary" aria-hidden />}
          <Icon
            className={cn(
              "size-[18px] shrink-0",
              item.ai ? "text-violet-300" : isActive ? "text-indigo-300" : "text-sidebar-muted group-hover:text-sidebar-foreground",
            )}
          />
          {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
          {!collapsed && item.ai && (
            <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-violet-200">AI</span>
          )}
          {!!badge && (
            <span
              className={cn(
                "flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500/90 px-1 text-[10px] font-semibold text-white",
                collapsed && "absolute top-0.5 right-1.5 h-3.5 min-w-3.5 text-[9px]",
              )}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  )

  if (!collapsed) return link
  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  )
}
