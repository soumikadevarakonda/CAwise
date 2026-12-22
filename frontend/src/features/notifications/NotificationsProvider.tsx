import { useCallback, useMemo, useState, type ReactNode } from "react"
import { notificationsSeed } from "@/demo/notifications"
import { NotificationsContext } from "./context"

/**
 * Phase 1A: in-memory notification inbox seeded with demo data.
 * Phase 9 replaces the state with /api/notifications + unread-count polling.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState(notificationsSeed)

  const markRead = useCallback((id: number) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })))
  }, [])

  const value = useMemo(
    () => ({ notifications, unreadCount: notifications.filter((n) => !n.read).length, markRead, markAllRead }),
    [notifications, markRead, markAllRead],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}
