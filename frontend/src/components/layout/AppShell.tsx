import { Suspense, useEffect, useState } from "react"
import { Outlet, useLocation } from "react-router"
import { ErrorBoundary } from "@/components/common/ErrorBoundary"
import { LoadingState } from "@/components/common/LoadingState"
import { cn } from "@/lib/utils"
import { MobileNav } from "./MobileNav"
import { Sidebar } from "./Sidebar"
import { Topbar } from "./Topbar"

const COLLAPSE_KEY = "cawise.sidebar.collapsed"

/** The single application shell used by every page. */
export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1")
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0")
  }, [collapsed])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="min-h-svh bg-background">
      <Sidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed((c) => !c)} />
      <MobileNav open={mobileOpen} onOpenChange={setMobileOpen} />
      <div className={cn("flex min-h-svh flex-col transition-[padding] duration-200", collapsed ? "lg:pl-[72px]" : "lg:pl-64")}>
        <Topbar onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* key resets the boundary when navigating away from a crashed page */}
          <ErrorBoundary key={pathname}>
            <Suspense fallback={<LoadingState />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
