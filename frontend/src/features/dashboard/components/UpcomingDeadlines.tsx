import { ArrowRight, Landmark, Receipt, Scale, Building } from "lucide-react"
import { Link } from "react-router"
import { ChartCard } from "@/components/common/ChartCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Progress } from "@/components/ui/progress"
import { upcomingComplianceDeadlines } from "@/demo/selectors"
import { memberById } from "@/demo/team"
import { daysUntil, formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"

const authorityMeta: Record<string, { label: string; icon: typeof Landmark; className: string }> = {
  GST: { label: "GST", icon: Receipt, className: "bg-primary-soft text-primary" },
  INCOME_TAX: { label: "Income Tax", icon: Landmark, className: "bg-info-soft text-info" },
  TDS: { label: "TDS", icon: Scale, className: "bg-neutral-soft text-neutral" },
  ROC: { label: "ROC / MCA", icon: Building, className: "bg-warning-soft text-warning" },
  OTHER: { label: "Other", icon: Landmark, className: "bg-neutral-soft text-neutral" },
}

export function UpcomingDeadlines() {
  const groups = upcomingComplianceDeadlines()

  return (
    <ChartCard
      className="h-full"
      title="Upcoming compliance deadlines"
      description="Statutory due dates across all clients"
      action={
        <Link to="/calendar" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Open calendar <ArrowRight className="size-3.5" />
        </Link>
      }
      contentClassName="px-2 pb-2 pt-2"
    >
      <ul className="divide-y">
        {groups.map((g) => {
          const days = daysUntil(g.dueDate)
          const meta = authorityMeta[g.authority] ?? authorityMeta.OTHER
          const Icon = meta.icon
          const pct = Math.round((g.completed / g.total) * 100)
          return (
            <li key={g.key}>
              <Link to="/tasks" className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-muted/60 sm:grid-cols-[auto_1fr_9rem_auto]">
                <div className="flex w-12 flex-col items-center rounded-lg border bg-card py-1 text-center shadow-xs">
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">{formatShortDate(g.dueDate).split(" ")[1]}</span>
                  <span className="text-lg leading-tight font-semibold tabular">{formatShortDate(g.dueDate).split(" ")[0]}</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold">{g.name}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className={cn("inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium", meta.className)}>
                      <Icon className="size-3" />
                      {meta.label}
                    </span>
                    <span className="truncate">
                      {g.total} client{g.total > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
                <div className="hidden space-y-1.5 sm:block">
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Filed</span>
                    <span className="font-medium text-foreground tabular">
                      {g.completed}/{g.total}
                    </span>
                  </div>
                  <Progress value={pct} className="h-1.5" aria-label={`${pct}% filed`} />
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  {days < 0 ? (
                    <StatusBadge status="OVERDUE" label={`${Math.abs(days)}d overdue`} />
                  ) : days <= 3 ? (
                    <StatusBadge status="DUE_SOON" label={days === 0 ? "Due today" : `In ${days} day${days > 1 ? "s" : ""}`} />
                  ) : (
                    <StatusBadge status="TODO" label={`In ${days} days`} />
                  )}
                  <div className="hidden -space-x-1.5 sm:flex">
                    {g.assigneeIds.slice(0, 3).map((id) => (
                      <UserAvatar key={id} name={memberById(id).name} size="sm" className="ring-2 ring-card" />
                    ))}
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </ChartCard>
  )
}
