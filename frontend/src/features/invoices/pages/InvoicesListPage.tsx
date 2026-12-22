import { AlertTriangle, CircleDollarSign, FilePen, Plus, Wallet } from "lucide-react"
import { useMemo, useState } from "react"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { SearchInput } from "@/components/common/SearchInput"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clientById } from "@/demo/clients"
import { revenueTrend } from "@/demo/dashboard"
import { balanceDue, invoices, isInvoiceOverdue, type DemoInvoice } from "@/demo/invoices"
import { totalOutstanding } from "@/demo/selectors"
import { formatINRCompact } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import { InvoicePreviewSheet } from "../components/InvoicePreviewSheet"
import { InvoicesTable } from "../components/InvoicesTable"

type Filter = "ALL" | "UNPAID" | "OVERDUE" | "PAID" | "DRAFT"

const filters: { value: Filter; label: string; test: (i: DemoInvoice) => boolean }[] = [
  { value: "ALL", label: "All", test: () => true },
  { value: "UNPAID", label: "Unpaid", test: (i) => (i.status === "ISSUED" || i.status === "PARTIALLY_PAID") && balanceDue(i) > 0 },
  { value: "OVERDUE", label: "Overdue", test: (i) => isInvoiceOverdue(i) },
  { value: "PAID", label: "Paid", test: (i) => i.status === "PAID" },
  { value: "DRAFT", label: "Drafts", test: (i) => i.status === "DRAFT" },
]

export default function InvoicesListPage() {
  const [filter, setFilter] = useState<Filter>("ALL")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<DemoInvoice | null>(null)

  const filtered = useMemo(() => {
    const test = filters.find((f) => f.value === filter)!.test
    const q = query.trim().toLowerCase()
    return invoices.filter((i) => test(i) && (!q || (i.number ?? "draft").toLowerCase().includes(q) || (clientById(i.clientId)?.name.toLowerCase().includes(q) ?? false)))
  }, [filter, query])

  const overdue = invoices.filter((i) => isInvoiceOverdue(i))
  const overdueAmount = overdue.reduce((s, i) => s + balanceDue(i), 0)
  const collectedThisMonth = revenueTrend[revenueTrend.length - 1].collected

  return (
    <>
      <PageHeader
        title="Invoices & payments"
        description="GST-compliant invoices with automatic CGST/SGST or IGST, payment tracking and receivables follow-up."
        badge={<DemoDataBadge />}
        actions={
          <Button size="lg" onClick={() => previewAction("Create invoice", "Phase 7 (invoices & payments)")}>
            <Plus /> New invoice
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Outstanding" value={formatINRCompact(totalOutstanding())} icon={Wallet} hint="issued, not yet collected" />
        <KpiCard label="Overdue" value={formatINRCompact(overdueAmount)} icon={AlertTriangle} tone="danger" hint={`${overdue.length} invoices past due date`} />
        <KpiCard label="Collected this month" value={formatINRCompact(collectedThisMonth)} icon={CircleDollarSign} tone="success" delta={{ value: "-22%", direction: "down" }} hint="vs October" />
        <KpiCard label="Drafts" value={invoices.filter((i) => i.status === "DRAFT").length} icon={FilePen} tone="neutral" hint="ready to issue" />
      </div>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <div className="overflow-x-auto">
            <TabsList className="h-9 bg-muted">
              {filters.map((f) => (
                <TabsTrigger key={f.value} value={f.value} className="px-3">
                  {f.label}
                  <span className="ml-1 rounded-full bg-background/80 px-1.5 text-[11px] text-muted-foreground tabular">{invoices.filter(f.test).length}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <SearchInput value={query} onChange={setQuery} placeholder="Search invoice no. or client…" />
      </div>

      <InvoicesTable data={filtered} onRowClick={setSelected} />
      <InvoicePreviewSheet invoice={selected} onOpenChange={(o) => !o && setSelected(null)} />
    </>
  )
}
