import { createContext, useContext } from "react"
import type { DemoNotification } from "@/demo/notifications"

export interface NotificationsState {
  notifications: DemoNotification[]
  unreadCount: number
  markRead: (id: number) => void
  markAllRead: () => void
}

export const NotificationsContext = createContext<NotificationsState | null>(null)

/** Shared by the topbar bell and the notifications page so read state stays in sync. */
export function useNotifications(): NotificationsState {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationsProvider>")
  return ctx
}
