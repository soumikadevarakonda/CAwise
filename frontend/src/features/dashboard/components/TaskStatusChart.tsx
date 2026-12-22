import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { Link } from "react-router"
import { ChartCard, ChartTooltip } from "@/components/common/ChartCard"
import { statusLabel } from "@/components/common/status"
import { overdueTasks, taskStatusCounts, tasksDueWithin } from "@/demo/selectors"
import type { TaskStatus } from "@/types/enums"

// Task states use the reserved status colours (always paired with a text label).
const colorByStatus: Partial<Record<TaskStatus, string>> = {
  COMPLETED: "var(--success)",
  UNDER_REVIEW: "var(--warning)",
  IN_PROGRESS: "var(--info)",
  WAITING_ON_CLIENT: "#fbbf24",
  TODO: "#cbd5e1",
}

export function TaskStatusChart() {
  const data = taskStatusCounts().filter((d) => d.count > 0)
  const total = data.reduce((s, d) => s + d.count, 0)
  const completed = data.find((d) => d.status === "COMPLETED")?.count ?? 0
  const rate = Math.round((completed / total) * 100)

  return (
    <ChartCard
      className="h-full"
      contentClassName="flex flex-col justify-between gap-6"
      title="Task completion"
      description="Current task pipeline by status"
      action={
        <Link to="/tasks" className="text-xs font-medium text-primary hover:underline">
          View tasks
        </Link>
      }
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col xl:flex-row">
        <div className="relative size-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 176, height: 176 }}>
            <PieChart>
              <Pie
                data={data.map((d) => ({ ...d, label: statusLabel(d.status) }))}
                dataKey="count"
                nameKey="label"
                innerRadius="68%"
                outerRadius="100%"
                paddingAngle={2}
                cornerRadius={4}
                stroke="var(--card)"
                strokeWidth={2}
                startAngle={90}
                endAngle={-270}
              >
                {data.map((d) => (
                  <Cell key={d.status} fill={colorByStatus[d.status]} />
                ))}
              </Pie>
              <Tooltip content={(props) => <ChartTooltip {...props} formatter={(v) => `${v} tasks`} />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tracking-tight tabular">{rate}%</span>
            <span className="text-[11px] text-muted-foreground">completed</span>
          </div>
        </div>
        <ul className="w-full space-y-2" aria-label="Task status legend">
          {data.map((d) => (
            <li key={d.status} className="flex items-center justify-between gap-3 text-[13px]">
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: colorByStatus[d.status] }} />
                {statusLabel(d.status)}
              </span>
              <span className="font-semibold tabular">{d.count}</span>
            </li>
          ))}
          <li className="flex items-center justify-between border-t pt-2 text-[13px]">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold tabular">{total}</span>
          </li>
        </ul>
      </div>
      <dl className="grid grid-cols-3 divide-x rounded-lg border bg-muted/40 text-center">
        {[
          { label: "Overdue", value: overdueTasks().length, className: "text-danger" },
          { label: "Due in 7 days", value: tasksDueWithin(7).length, className: "text-warning" },
          { label: "Filed", value: completed, className: "text-success" },
        ].map((s) => (
          <div key={s.label} className="px-2 py-3">
            <dt className="text-[11px] font-medium text-muted-foreground">{s.label}</dt>
            <dd className={`mt-0.5 text-lg font-semibold tabular ${s.className}`}>{s.value}</dd>
          </div>
        ))}
      </dl>
    </ChartCard>
  )
}
