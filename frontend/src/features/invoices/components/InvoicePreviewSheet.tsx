import { IndianRupee, Printer } from "lucide-react"
import { CurrencyText } from "@/components/common/CurrencyText"
import { StatusBadge } from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { clientById } from "@/demo/clients"
import { balanceDue, isInvoiceOverdue, type DemoInvoice } from "@/demo/invoices"
import { firmProfile } from "@/demo/team"
import { formatDate, maskIdentifier } from "@/lib/format"
import { previewAction } from "@/lib/preview"

export function InvoicePreviewSheet({ invoice, onOpenChange }: { invoice: DemoInvoice | null; onOpenChange: (open: boolean) => void }) {
  const client = invoice ? clientById(invoice.clientId) : undefined
  return (
    <Sheet open={!!invoice} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-xl">
        {invoice && client && (
          <>
            <SheetHeader className="border-b">
              <div className="flex items-center gap-2">
                {isInvoiceOverdue(invoice) ? <StatusBadge status="OVERDUE" /> : <StatusBadge status={invoice.status} />}
              </div>
              <SheetTitle className="font-mono text-lg">{invoice.number ?? "Draft invoice"}</SheetTitle>
              <SheetDescription>Tax invoice preview · GST computed {invoice.igst ? "as IGST (inter-state)" : "as CGST + SGST (intra-state)"}</SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="rounded-xl border bg-card p-5 shadow-xs">
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div>
                    <p className="text-sm font-semibold">{firmProfile.firmName}</p>
                    <p className="text-xs text-muted-foreground">{firmProfile.tagline} · FRN {firmProfile.frn}</p>
                    <p className="mt-1 text-xs text-muted-foreground">GSTIN {firmProfile.gstin}</p>
                  </div>
                  <div className="text-xs sm:text-right">
                    <p className="text-muted-foreground">Invoice date</p>
                    <p className="font-medium">{formatDate(invoice.invoiceDate)}</p>
                    <p className="mt-1 text-muted-foreground">Due date</p>
                    <p className="font-medium">{formatDate(invoice.dueDate)}</p>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="text-xs">
                  <p className="text-muted-foreground">Billed to</p>
                  <p className="text-sm font-semibold">{client.name}</p>
                  <p className="text-muted-foreground">
                    {client.city}, {client.state} · GSTIN {client.gstin ? maskIdentifier(client.gstin) : "Unregistered"}
                  </p>
                </div>
                <table className="mt-4 w-full text-[13px]">
                  <thead>
                    <tr className="border-b text-left text-[11px] tracking-wide text-muted-foreground uppercase">
                      <th className="py-2 font-medium">Description</th>
                      <th className="py-2 pr-4 font-medium">SAC</th>
                      <th className="py-2 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.lineItems.map((li) => (
                      <tr key={li.description} className="border-b last:border-0">
                        <td className="py-2.5 pr-3">{li.description}</td>
                        <td className="py-2.5 pr-4 text-muted-foreground tabular">{li.sac}</td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <CurrencyText amount={li.amount} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-3 ml-auto max-w-64 space-y-1.5 text-[13px]">
                  <Row label="Taxable value" amount={invoice.subtotal} />
                  {invoice.igst ? (
                    <Row label="IGST @ 18%" amount={invoice.igst} />
                  ) : (
                    <>
                      <Row label="CGST @ 9%" amount={invoice.cgst} />
                      <Row label="SGST @ 9%" amount={invoice.sgst} />
                    </>
                  )}
                  <Separator />
                  <Row label="Total" amount={invoice.total} strong />
                  {invoice.amountPaid > 0 && <Row label="Paid" amount={-invoice.amountPaid} />}
                  {invoice.status !== "DRAFT" && <Row label="Balance due" amount={balanceDue(invoice)} strong />}
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Bank: {firmProfile.bankName} · IFSC {firmProfile.ifsc} · UPI {firmProfile.upiId}
              </p>
            </div>
            <SheetFooter className="flex-row justify-end border-t">
              <Button variant="outline" onClick={() => previewAction("Print / download PDF", "Phase 7")}>
                <Printer /> Print
              </Button>
              {invoice.status !== "PAID" && invoice.status !== "DRAFT" && (
                <Button onClick={() => previewAction("Record payment", "Phase 7 (invoices & payments)")}>
                  <IndianRupee /> Record payment
                </Button>
              )}
              {invoice.status === "DRAFT" && <Button onClick={() => previewAction("Issue invoice", "Phase 7 (invoices & payments)")}>Issue invoice</Button>}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function Row({ label, amount, strong }: { label: string; amount: number; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between font-semibold" : "flex justify-between text-muted-foreground"}>
      <span>{label}</span>
      <CurrencyText amount={amount} className={strong ? "text-foreground" : ""} />
    </div>
  )
}
