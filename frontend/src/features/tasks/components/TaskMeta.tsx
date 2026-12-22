import { MessageSquare } from "lucide-react"
import type { TaskPriority } from "@/types/enums"
import { cn } from "@/lib/utils"

const priorityMeta: Record<TaskPriority, { label: string; dot: string }> = {
  URGENT: { label: "Urgent", dot: "bg-danger" },
  HIGH: { label: "High", dot: "bg-warning" },
  MEDIUM: { label: "Medium", dot: "bg-primary" },
  LOW: { label: "Low", dot: "bg-slate-400" },
}

export function PriorityIndicator({ priority, className }: { priority: TaskPriority; className?: string }) {
  const meta = priorityMeta[priority]
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80", className)}>
      <span className={cn("size-2 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  )
}

export function CommentCount({ count }: { count: number }) {
  if (!count) return null
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground" aria-label={`${count} comments`}>
      <MessageSquare className="size-3.5" />
      {count}
    </span>
  )
}
