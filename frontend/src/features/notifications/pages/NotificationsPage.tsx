import { BellOff, CheckCheck } from "lucide-react"
import { useState } from "react"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { NotificationItem } from "../components/NotificationItem"
import { useNotifications } from "../context"

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const shown = filter === "unread" ? notifications.filter((n) => !n.read) : notifications

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Assignments, deadline reminders, AI results and payments — in one inbox."
        badge={<DemoDataBadge />}
        actions={
          <Button variant="outline" size="lg" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />
      <div className="mx-auto max-w-3xl">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "unread")} className="mb-4">
          <TabsList className="h-9 bg-muted">
            <TabsTrigger value="all" className="px-3">
              All <span className="ml-1 text-[11px] text-muted-foreground tabular">{notifications.length}</span>
            </TabsTrigger>
            <TabsTrigger value="unread" className="px-3">
              Unread <span className="ml-1 text-[11px] text-muted-foreground tabular">{unreadCount}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <section className="rounded-xl border bg-card p-1.5 shadow-xs">
          {shown.length === 0 ? (
            <EmptyState icon={BellOff} title="You're all caught up" description="New alerts about tasks, documents and payments will appear here." />
          ) : (
            <div className="space-y-0.5">
              {shown.map((n) => (
                <NotificationItem key={n.id} notification={n} onOpen={markRead} />
              ))}
            </div>
          )}
        </section>
        <PhaseNotice phase="Phase 9" className="mt-4">
          Notifications are generated from task, document and billing events plus a daily 8:00 AM IST reminder job.
        </PhaseNotice>
      </div>
    </>
  )
}
