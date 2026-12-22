import { Link } from "react-router"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { clientById } from "@/demo/clients"
import { isOverdue, type DemoTask } from "@/demo/tasks"
import { memberById } from "@/demo/team"
import { daysUntil, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { priorityRank } from "../constants"
import { CommentCount, PriorityIndicator } from "./TaskMeta"

const authorityLabel: Record<string, string> = { GST: "GST", INCOME_TAX: "Income Tax", TDS: "TDS", ROC: "ROC" }

export function TasksTable({
  data,
  hideClient,
  onRowClick,
  pageSize,
}: {
  data: DemoTask[]
  hideClient?: boolean
  onRowClick?: (task: DemoTask) => void
  pageSize?: number
}) {
  const columns: DataTableColumn<DemoTask>[] = [
    {
      id: "title",
      header: "Task",
      sortValue: (t) => t.title,
      cell: (t) => (
        <div className="min-w-52">
          <p className="font-semibold">{t.title}</p>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            {t.authority ? (
              <span className="rounded bg-primary-soft px-1.5 py-px text-[10px] font-semibold text-primary">{authorityLabel[t.authority] ?? t.authority}</span>
            ) : (
              <span className="rounded bg-muted px-1.5 py-px text-[10px] font-semibold text-muted-foreground">General</span>
            )}
            <span>T-{t.id}</span>
            <CommentCount count={t.comments} />
          </p>
        </div>
      ),
    },
    ...(hideClient
      ? []
      : [
          {
            id: "client",
            header: "Client",
            sortValue: (t: DemoTask) => clientById(t.clientId)?.name ?? "",
            cell: (t: DemoTask) => (
              <Link to={`/clients/${t.clientId}?tab=tasks`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-primary hover:underline">
                {clientById(t.clientId)?.name}
              </Link>
            ),
          },
        ]),
    {
      id: "due",
      header: "Due date",
      sortValue: (t) => t.dueDate,
      cell: (t) => {
        const overdue = isOverdue(t)
        const days = daysUntil(t.dueDate)
        return (
          <div className="whitespace-nowrap">
            <p className={cn("font-medium tabular", overdue && "text-danger")}>{formatDate(t.dueDate)}</p>
            <p className={cn("text-xs", overdue ? "text-danger" : "text-muted-foreground")}>
              {t.status === "COMPLETED" ? "Filed" : overdue ? `${Math.abs(days)} days overdue` : days === 0 ? "Due today" : `in ${days} days`}
            </p>
          </div>
        )
      },
    },
    { id: "priority", header: "Priority", sortValue: (t) => priorityRank[t.priority], cell: (t) => <PriorityIndicator priority={t.priority} /> },
    {
      id: "assignee",
      header: "Assignee",
      sortValue: (t) => memberById(t.assigneeId).name,
      cell: (t) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <UserAvatar name={memberById(t.assigneeId).name} size="sm" />
          {memberById(t.assigneeId).name.replace(/^CA /, "")}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      sortValue: (t) => t.status,
      cell: (t) => (isOverdue(t) ? <StatusBadge status="OVERDUE" /> : <StatusBadge status={t.status} />),
    },
  ]
  return (
    <DataTable
      label="Tasks"
      data={data}
      columns={columns}
      getRowId={(t) => t.id}
      onRowClick={onRowClick}
      initialSort={{ id: "due" }}
      pageSize={pageSize}
    />
  )
}
