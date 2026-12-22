import { CalendarDays } from "lucide-react"
import { StatusBadge } from "@/components/common/StatusBadge"
import { statusLabel, statusTone, toneClasses } from "@/components/common/status"
import { UserAvatar } from "@/components/common/UserAvatar"
import { clientById } from "@/demo/clients"
import { isOverdue, taskStatusOrder, type DemoTask } from "@/demo/tasks"
import { memberById } from "@/demo/team"
import { formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { CommentCount, PriorityIndicator } from "./TaskMeta"

export function TaskBoard({ data, onOpen }: { data: DemoTask[]; onOpen: (task: DemoTask) => void }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <div className="grid min-w-[1100px] grid-cols-5 gap-3">
        {taskStatusOrder.map((status) => {
          const items = data.filter((t) => t.status === status).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
          return (
            <section key={status} className="flex flex-col rounded-xl border bg-muted/40" aria-label={statusLabel(status)}>
              <header className="flex items-center justify-between px-3 py-2.5">
                <span className="flex items-center gap-2 text-[13px] font-semibold">
                  <span className={cn("size-2 rounded-full", toneClasses[statusTone(status)].dot)} />
                  {statusLabel(status)}
                </span>
                <span className="rounded-full bg-card px-2 text-xs font-medium text-muted-foreground ring-1 ring-border tabular">{items.length}</span>
              </header>
              <div className="flex-1 space-y-2 px-2 pb-2">
                {items.length === 0 && <p className="rounded-lg border border-dashed py-6 text-center text-xs text-muted-foreground">No tasks</p>}
                {items.map((t) => {
                  const overdue = isOverdue(t)
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onOpen(t)}
                      className="w-full rounded-lg border bg-card p-3 text-left shadow-xs transition hover:border-primary/30 hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <PriorityIndicator priority={t.priority} />
                        {overdue && <StatusBadge status="OVERDUE" className="h-5 px-2 text-[10px]" />}
                      </div>
                      <p className="text-[13px] leading-snug font-semibold">{t.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{clientById(t.clientId)?.name}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className={cn("inline-flex items-center gap-1 text-xs", overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                          <CalendarDays className="size-3.5" />
                          {formatShortDate(t.dueDate)}
                        </span>
                        <span className="flex items-center gap-2">
                          <CommentCount count={t.comments} />
                          <UserAvatar name={memberById(t.assigneeId).name} size="sm" />
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
