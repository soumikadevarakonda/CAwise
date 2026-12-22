import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarDays,
  CheckSquare,
  FileSignature,
  FolderOpen,
  LayoutDashboard,
  Receipt,
  ScanText,
  Settings,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Violet styling — reserved for AI features. */
  ai?: boolean
  badgeKey?: "overdueTasks"
  description: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

/** Sidebar navigation (PROJECT_STRUCTURE.md §7.2). Role filtering arrives with auth in Phase 2. */
export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, description: "Practice overview and insights" },
      { label: "AI Assistant", to: "/assistant", icon: Sparkles, ai: true, description: "Ask questions about your practice" },
    ],
  },
  {
    label: "Practice",
    items: [
      { label: "Clients", to: "/clients", icon: Users, description: "Client master and profiles" },
      { label: "Services", to: "/services", icon: Briefcase, description: "Service catalogue and compliance mapping" },
      { label: "Engagements", to: "/engagements", icon: FileSignature, description: "Client × service × financial year" },
      { label: "Tasks", to: "/tasks", icon: CheckSquare, badgeKey: "overdueTasks", description: "Tasks and statutory compliance" },
      { label: "Calendar", to: "/calendar", icon: CalendarDays, description: "Deadlines from tasks and invoices" },
      { label: "Documents", to: "/documents", icon: FolderOpen, description: "Client documents and verification" },
      { label: "Doc Intelligence", to: "/document-intelligence", icon: ScanText, ai: true, description: "AI extraction and cross-checks" },
    ],
  },
  {
    label: "Finance",
    items: [
      { label: "Invoices", to: "/invoices", icon: Receipt, description: "GST invoices and payments" },
      { label: "Reports", to: "/reports", icon: BarChart3, description: "Revenue, receivables and productivity" },
    ],
  },
]

export const footerNavItems: NavItem[] = [
  { label: "Notifications", to: "/notifications", icon: Bell, description: "Alerts and reminders" },
  { label: "Settings", to: "/settings", icon: Settings, description: "Profile, firm and team" },
]

export const allNavItems: NavItem[] = [...navGroups.flatMap((g) => g.items), ...footerNavItems]

/** Finds the nav item and group that own a pathname (used for breadcrumbs and search). */
export function findNavMatch(pathname: string): { group: string; item: NavItem } | null {
  for (const group of navGroups) {
    const item = group.items.find((i) => pathname === i.to || pathname.startsWith(i.to + "/"))
    if (item) return { group: group.label, item }
  }
  const footer = footerNavItems.find((i) => pathname === i.to || pathname.startsWith(i.to + "/"))
  return footer ? { group: "Workspace", item: footer } : null
}

export const APP_NAME = import.meta.env.VITE_APP_NAME ?? "CAWise"
