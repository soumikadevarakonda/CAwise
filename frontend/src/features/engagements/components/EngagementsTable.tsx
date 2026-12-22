import { Link } from "react-router"
import { CurrencyText } from "@/components/common/CurrencyText"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { Progress } from "@/components/ui/progress"
import { clientById } from "@/demo/clients"
import type { DemoEngagement } from "@/demo/engagements"
import { serviceByCode } from "@/demo/services"
import { memberById } from "@/demo/team"

const frequencyLabel = { ONE_TIME: "one-time", MONTHLY: "/ month", QUARTERLY: "/ quarter", ANNUAL: "/ year" } as const

export function EngagementsTable({ data, hideClient, pageSize }: { data: DemoEngagement[]; hideClient?: boolean; pageSize?: number }) {
  const columns: DataTableColumn<DemoEngagement>[] = [
    {
      id: "service",
      header: "Engagement",
      sortValue: (e) => serviceByCode(e.serviceCode).name,
      cell: (e) => (
        <div className="min-w-44">
          <p className="font-semibold">{serviceByCode(e.serviceCode).name}</p>
          <p className="text-xs text-muted-foreground">FY {e.financialYear} · ENG-{String(e.id).padStart(4, "0")}</p>
        </div>
      ),
    },
    ...(hideClient
      ? []
      : [
          {
            id: "client",
            header: "Client",
            sortValue: (e: DemoEngagement) => clientById(e.clientId)?.name ?? "",
            cell: (e: DemoEngagement) => (
              <Link to={`/clients/${e.clientId}`} className="font-medium hover:text-primary hover:underline">
                {clientById(e.clientId)?.name}
              </Link>
            ),
          },
        ]),
    {
      id: "fee",
      header: "Fee",
      align: "right",
      sortValue: (e) => e.feeAmount,
      cell: (e) => {
        const freq = serviceByCode(e.serviceCode).billingFrequency
        return (
          <span className="whitespace-nowrap">
            <CurrencyText amount={e.feeAmount} whole className="font-medium" />
            <span className="ml-1 text-xs text-muted-foreground">{frequencyLabel[freq]}</span>
          </span>
        )
      },
    },
    {
      id: "progress",
      header: "Progress",
      sortValue: (e) => e.progress.completed / e.progress.total,
      cell: (e) => {
        const pct = Math.round((e.progress.completed / e.progress.total) * 100)
        return (
          <div className="w-32 space-y-1">
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>
                {e.progress.completed}/{e.progress.total} tasks
              </span>
              <span className="tabular">{pct}%</span>
            </div>
            <Progress value={pct} className="h-1.5" aria-label={`${pct}% complete`} />
          </div>
        )
      },
    },
    {
      id: "manager",
      header: "Manager",
      sortValue: (e) => memberById(e.managerId).name,
      cell: (e) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <UserAvatar name={memberById(e.managerId).name} size="sm" />
          {memberById(e.managerId).name}
        </span>
      ),
    },
    { id: "status", header: "Status", sortValue: (e) => e.status, cell: (e) => <StatusBadge status={e.status} /> },
  ]
  return <DataTable label="Engagements" data={data} columns={columns} getRowId={(e) => e.id} pageSize={pageSize} />
}
