import { CheckCircle2, MessageSquarePlus } from "lucide-react"
import { Link } from "react-router"
import { DetailList } from "@/components/common/DetailList"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { clientById } from "@/demo/clients"
import { complianceTypes } from "@/demo/services"
import { isOverdue, type DemoTask } from "@/demo/tasks"
import { memberById } from "@/demo/team"
import { formatDate, formatRelativeDays } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import { formatPeriod } from "@/demo/selectors"
import { PriorityIndicator } from "./TaskMeta"

export function TaskDetailSheet({ task, onOpenChange }: { task: DemoTask | null; onOpenChange: (open: boolean) => void }) {
  const compliance = task?.complianceCode ? complianceTypes.find((c) => c.code === task.complianceCode) : null
  return (
    <Sheet open={!!task} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        {task && (
          <>
            <SheetHeader className="border-b">
              <div className="flex flex-wrap items-center gap-2">
                {isOverdue(task) ? <StatusBadge status="OVERDUE" /> : <StatusBadge status={task.status} />}
                <PriorityIndicator priority={task.priority} />
                <span className="text-xs text-muted-foreground">T-{task.id}</span>
              </div>
              <SheetTitle className="text-lg">{task.title}</SheetTitle>
              <SheetDescription>
                <Link to={`/clients/${task.clientId}`} className="font-medium text-primary hover:underline" onClick={() => onOpenChange(false)}>
                  {clientById(task.clientId)?.name}
                </Link>
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              <DetailList
                items={[
                  { label: "Due date", value: `${formatDate(task.dueDate)} · ${formatRelativeDays(task.dueDate)}` },
                  {
                    label: "Assignee",
                    value: (
                      <span className="flex items-center gap-2">
                        <UserAvatar name={memberById(task.assigneeId).name} size="sm" />
                        {memberById(task.assigneeId).name}
                      </span>
                    ),
                  },
                  { label: "Compliance type", value: compliance?.name ?? "General task" },
                  { label: "Period", value: task.period ? formatPeriod(task.period) : "—" },
                  { label: "Statutory due rule", value: compliance?.dueRule ?? "—" },
                  { label: "Filing reference (ARN)", value: task.status === "COMPLETED" && compliance ? `AA27${task.id}26${String(task.clientId).padStart(5, "0")}Q` : "Not filed yet" },
                ]}
              />
              <div>
                <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Checklist</p>
                <ul className="space-y-2 text-[13px]">
                  {["Collect data from client", "Prepare working & reconcile", "Partner review", "File & record acknowledgement"].map((step, i) => {
                    const done = task.status === "COMPLETED" || (task.status === "UNDER_REVIEW" && i < 2) || (task.status === "IN_PROGRESS" && i < 1)
                    return (
                      <li key={step} className="flex items-center gap-2">
                        <CheckCircle2 className={done ? "size-4 text-success" : "size-4 text-muted-foreground/40"} />
                        <span className={done ? "text-muted-foreground line-through" : ""}>{step}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <PhaseNotice phase="Phase 5">Status changes, comments and ARN capture are saved through the Tasks API.</PhaseNotice>
            </div>
            <SheetFooter className="flex-row justify-end border-t">
              <Button variant="outline" onClick={() => previewAction("Add comment", "Phase 5")}>
                <MessageSquarePlus /> Comment
              </Button>
              <Button onClick={() => previewAction("Update task status", "Phase 5")}>Update status</Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
