import { differenceInCalendarDays, parseISO } from "date-fns"
import type { InvoiceStatus } from "@/types/enums"
import { clientById } from "./clients"
import { firmProfile } from "./team"

export interface DemoLineItem {
  description: string
  sac: string
  amount: number
}

export interface DemoInvoice {
  id: number
  number: string | null
  clientId: number
  invoiceDate: string
  dueDate: string
  status: InvoiceStatus
  lineItems: DemoLineItem[]
  subtotal: number
  cgst: number
  sgst: number
  igst: number
  total: number
  amountPaid: number
}

type Row = [clientId: number, date: string, due: string, status: InvoiceStatus, items: DemoLineItem[], paid: number | "FULL"]

const rows: Row[] = [
  [13, "2026-09-30", "2026-10-15", "ISSUED", [{ description: "Statutory Audit FY 2025-26", sac: "998221", amount: 300000 }], 0],
  [7, "2026-10-05", "2026-10-20", "PARTIALLY_PAID", [{ description: "Statutory Audit FY 2025-26", sac: "998221", amount: 175000 }, { description: "ROC Annual Filing FY 2025-26", sac: "998222", amount: 25000 }], 23600],
  [2, "2026-10-12", "2026-10-27", "ISSUED", [{ description: "Statutory Audit FY 2025-26", sac: "998221", amount: 150000 }], 0],
  [10, "2026-10-18", "2026-11-02", "PARTIALLY_PAID", [{ description: "Bookkeeping Apr–Sep 2026", sac: "998222", amount: 100800 }, { description: "GST Return Filing Apr–Sep 2026", sac: "998231", amount: 37800 }], 21600],
  [3, "2026-10-20", "2026-11-04", "PAID", [{ description: "Tax Audit (Sec 44AB) FY 2025-26", sac: "998221", amount: 45000 }, { description: "ITR Filing AY 2026-27", sac: "998232", amount: 7500 }], "FULL"],
  [4, "2026-10-25", "2026-11-09", "ISSUED", [{ description: "Statutory Audit FY 2025-26", sac: "998221", amount: 75000 }], 0],
  [8, "2026-11-01", "2026-11-16", "ISSUED", [{ description: "TDS Returns Q1–Q2", sac: "998231", amount: 12000 }, { description: "GST notice representation", sac: "998231", amount: 42000 }], 0],
  [1, "2026-11-01", "2026-11-16", "PAID", [{ description: "GST Return Filing Oct 2026", sac: "998231", amount: 4500 }, { description: "Bookkeeping Oct 2026", sac: "998222", amount: 12000 }], "FULL"],
  [15, "2026-11-04", "2026-11-19", "ISSUED", [{ description: "Trust audit FY 2025-26", sac: "998221", amount: 30000 }], 0],
  [22, "2026-11-06", "2026-11-21", "ISSUED", [{ description: "Audit of co-operative society FY 2025-26", sac: "998221", amount: 40000 }], 0],
  [19, "2026-11-08", "2026-11-23", "PARTIALLY_PAID", [{ description: "GST & TDS compliance Q2", sac: "998231", amount: 31500 }], 10620],
  [24, "2026-11-10", "2026-11-25", "ISSUED", [{ description: "GST, TDS & ITR retainer Q2", sac: "998231", amount: 27000 }], 0],
  [6, "2026-11-12", "2026-11-27", "ISSUED", [{ description: "GST Return Filing Jul–Oct 2026", sac: "998231", amount: 13500 }], 0],
  [17, "2026-11-15", "2026-11-30", "ISSUED", [{ description: "Bookkeeping Jul–Oct 2026", sac: "998222", amount: 12000 }], 0],
  [23, "2026-11-18", "2026-12-03", "ISSUED", [{ description: "Bookkeeping & GST Oct 2026", sac: "998222", amount: 15000 }], 0],
  [14, "2026-11-20", "2026-12-05", "ISSUED", [{ description: "GST Return Filing Q2", sac: "998231", amount: 9000 }], 0],
  [5, "2026-11-21", "2026-12-06", "ISSUED", [{ description: "ITR Filing AY 2026-27 + capital gains computation", sac: "998232", amount: 7500 }], 0],
  [18, "2026-11-22", "2026-12-07", "ISSUED", [{ description: "GST Return Filing Oct 2026", sac: "998231", amount: 4500 }], 0],
  [2, "2026-11-24", "2026-12-09", "PAID", [{ description: "TDS Return Q2", sac: "998231", amount: 9000 }], "FULL"],
  [12, "2026-11-25", "2026-12-10", "DRAFT", [{ description: "Onboarding: GST registration amendment", sac: "998231", amount: 6500 }], 0],
  [20, "2026-11-26", "2026-12-11", "DRAFT", [{ description: "Statutory Audit FY 2026-27 (advance)", sac: "998221", amount: 50000 }], 0],
]

const round2 = (n: number) => Math.round(n * 100) / 100

let seq = 112
export const invoices: DemoInvoice[] = rows.map((r, i) => {
  const [clientId, invoiceDate, dueDate, status, lineItems, paid] = r
  const client = clientById(clientId)
  const intraState = client?.stateCode === firmProfile.stateCode
  const subtotal = lineItems.reduce((sum, li) => sum + li.amount, 0)
  const tax = round2(subtotal * 0.18)
  const cgst = intraState ? round2(tax / 2) : 0
  const sgst = intraState ? round2(tax / 2) : 0
  const igst = intraState ? 0 : tax
  const total = round2(subtotal + tax)
  return {
    id: 501 + i,
    number: status === "DRAFT" ? null : `${firmProfile.invoicePrefix}/2026-27/${String(seq++).padStart(4, "0")}`,
    clientId,
    invoiceDate,
    dueDate,
    status,
    lineItems,
    subtotal,
    cgst,
    sgst,
    igst,
    total,
    amountPaid: paid === "FULL" ? total : paid,
  }
})

export function balanceDue(inv: DemoInvoice): number {
  return round2(inv.total - inv.amountPaid)
}

export function isInvoiceOverdue(inv: DemoInvoice, now: Date = new Date()): boolean {
  if (inv.status === "DRAFT" || inv.status === "PAID" || inv.status === "CANCELLED") return false
  return differenceInCalendarDays(parseISO(inv.dueDate), now) < 0
}

export function invoicesForClient(clientId: number): DemoInvoice[] {
  return invoices.filter((inv) => inv.clientId === clientId)
}
