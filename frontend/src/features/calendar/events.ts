import { clientById } from "@/demo/clients"
import { balanceDue, invoices, isInvoiceOverdue } from "@/demo/invoices"
import { isOverdue, tasks } from "@/demo/tasks"

export type EventKind = "GST" | "INCOME_TAX" | "TDS" | "ROC" | "GENERAL" | "INVOICE"

export interface CalendarEvent {
  id: string
  sourceType: "TASK" | "INVOICE"
  sourceId: number
  kind: EventKind
  title: string
  date: string
  clientId: number
  clientName: string
  status: string
  overdue: boolean
}

export const kindMeta: Record<EventKind, { label: string; color: string }> = {
  GST: { label: "GST", color: "var(--chart-1)" },
  INCOME_TAX: { label: "Income Tax", color: "var(--chart-2)" },
  TDS: { label: "TDS", color: "var(--chart-3)" },
  ROC: { label: "ROC / MCA", color: "var(--chart-4)" },
  GENERAL: { label: "General", color: "var(--chart-5)" },
  INVOICE: { label: "Invoice due", color: "var(--foreground)" },
}

/**
 * The calendar owns no records: events are projected from task due dates and
 * unpaid invoice due dates (PROJECT_STRUCTURE.md §6 — Calendar is presentation only).
 */
export function buildCalendarEvents(now = new Date()): CalendarEvent[] {
  const taskEvents: CalendarEvent[] = tasks.map((t) => ({
    id: `TASK-${t.id}`,
    sourceType: "TASK",
    sourceId: t.id,
    kind: (t.authority && t.authority !== "OTHER" ? t.authority : "GENERAL") as EventKind,
    title: t.title,
    date: t.dueDate,
    clientId: t.clientId,
    clientName: clientById(t.clientId)?.name ?? "",
    status: t.status,
    overdue: isOverdue(t, now),
  }))
  const invoiceEvents: CalendarEvent[] = invoices
    .filter((i) => i.status !== "DRAFT" && i.status !== "CANCELLED" && balanceDue(i) > 0)
    .map((i) => ({
      id: `INVOICE-${i.id}`,
      sourceType: "INVOICE",
      sourceId: i.id,
      kind: "INVOICE",
      title: `Invoice ${i.number} due`,
      date: i.dueDate,
      clientId: i.clientId,
      clientName: clientById(i.clientId)?.name ?? "",
      status: i.status,
      overdue: isInvoiceOverdue(i, now),
    }))
  return [...taskEvents, ...invoiceEvents]
}
