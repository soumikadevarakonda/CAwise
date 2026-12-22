import type { ReactNode } from "react"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { NotificationsProvider } from "@/features/notifications/NotificationsProvider"

/** Global providers. React Query + AuthProvider join here in Phase 2. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <NotificationsProvider>
        {children}
        <Toaster position="bottom-right" closeButton />
      </NotificationsProvider>
    </TooltipProvider>
  )
}
