import { Link } from "react-router"
import { CurrencyText } from "@/components/common/CurrencyText"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { StatusBadge } from "@/components/common/StatusBadge"
import { clientById } from "@/demo/clients"
import { balanceDue, isInvoiceOverdue, type DemoInvoice } from "@/demo/invoices"
import { daysUntil, formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export function InvoicesTable({
  data,
  hideClient,
  onRowClick,
  pageSize,
}: {
  data: DemoInvoice[]
  hideClient?: boolean
  onRowClick?: (inv: DemoInvoice) => void
  pageSize?: number
}) {
  const columns: DataTableColumn<DemoInvoice>[] = [
    {
      id: "number",
      header: "Invoice",
      sortValue: (i) => i.invoiceDate,
      cell: (i) => (
        <div className="min-w-36">
          <p className="font-mono text-[13px] font-semibold tracking-tight">{i.number ?? "Draft"}</p>
          <p className="text-xs text-muted-foreground">{formatDate(i.invoiceDate)}</p>
        </div>
      ),
    },
    ...(hideClient
      ? []
      : [
          {
            id: "client",
            header: "Client",
            sortValue: (i: DemoInvoice) => clientById(i.clientId)?.name ?? "",
            cell: (i: DemoInvoice) => (
              <Link to={`/clients/${i.clientId}?tab=invoices`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-primary hover:underline">
                {clientById(i.clientId)?.name}
              </Link>
            ),
          },
        ]),
    {
      id: "due",
      header: "Due",
      sortValue: (i) => i.dueDate,
      cell: (i) => {
        const overdue = isInvoiceOverdue(i)
        return (
          <div className="whitespace-nowrap">
            <p className={cn("tabular", overdue && "font-medium text-danger")}>{formatDate(i.dueDate)}</p>
            {overdue && <p className="text-xs text-danger">{Math.abs(daysUntil(i.dueDate))} days overdue</p>}
          </div>
        )
      },
    },
    { id: "total", header: "Amount", align: "right", sortValue: (i) => i.total, cell: (i) => <CurrencyText amount={i.total} className="font-medium" /> },
    {
      id: "balance",
      header: "Balance due",
      align: "right",
      sortValue: (i) => balanceDue(i),
      cell: (i) => {
        const bal = balanceDue(i)
        return bal > 0 && i.status !== "DRAFT" ? <CurrencyText amount={bal} className="font-semibold" /> : <span className="text-muted-foreground">—</span>
      },
    },
    {
      id: "status",
      header: "Status",
      sortValue: (i) => i.status,
      cell: (i) => (isInvoiceOverdue(i) ? <StatusBadge status="OVERDUE" /> : <StatusBadge status={i.status} />),
    },
  ]
  return (
    <DataTable
      label="Invoices"
      data={data}
      columns={columns}
      getRowId={(i) => i.id}
      onRowClick={onRowClick}
      initialSort={{ id: "number", desc: true }}
      pageSize={pageSize}
    />
  )
}
