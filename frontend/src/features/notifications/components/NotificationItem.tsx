import { AlertTriangle, BadgeIndianRupee, CalendarClock, CheckCircle2, FileUp, ScanText, UserPlus, type LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { formatDistanceToNowStrict, parseISO } from "date-fns"
import type { DemoNotification } from "@/demo/notifications"
import type { NotificationType } from "@/types/enums"
import { cn } from "@/lib/utils"

const iconByType: Record<NotificationType, { icon: LucideIcon; className: string }> = {
  TASK_OVERDUE: { icon: AlertTriangle, className: "bg-danger-soft text-danger" },
  TASK_DUE_SOON: { icon: CalendarClock, className: "bg-warning-soft text-warning" },
  TASK_ASSIGNED: { icon: UserPlus, className: "bg-primary-soft text-primary" },
  TASK_SUBMITTED_FOR_REVIEW: { icon: CheckCircle2, className: "bg-info-soft text-info" },
  DOCUMENT_UPLOADED: { icon: FileUp, className: "bg-neutral-soft text-neutral" },
  DOCUMENT_ANALYSIS_COMPLETED: { icon: ScanText, className: "bg-ai-soft text-ai" },
  INVOICE_OVERDUE: { icon: BadgeIndianRupee, className: "bg-danger-soft text-danger" },
  PAYMENT_RECEIVED: { icon: BadgeIndianRupee, className: "bg-success-soft text-success" },
}

interface NotificationItemProps {
  notification: DemoNotification
  onOpen: (id: number) => void
  dense?: boolean
}

export function NotificationItem({ notification: n, onOpen, dense }: NotificationItemProps) {
  const { icon: Icon, className } = iconByType[n.type]
  return (
    <Link
      to={n.link}
      onClick={() => onOpen(n.id)}
      className={cn(
        "group flex gap-3 rounded-lg transition-colors hover:bg-muted/70",
        dense ? "px-3 py-2.5" : "px-4 py-3.5",
        !n.read && "bg-primary-soft/40",
      )}
    >
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", className)}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={cn("truncate text-[13px]", n.read ? "font-medium" : "font-semibold")}>{n.title}</span>
          {!n.read && <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
        </span>
        <span className="line-clamp-2 text-xs text-muted-foreground">{n.message}</span>
        <span className="mt-0.5 block text-[11px] text-muted-foreground/80">
          {formatDistanceToNowStrict(parseISO(n.createdAt), { addSuffix: true })}
        </span>
      </span>
    </Link>
  )
}
