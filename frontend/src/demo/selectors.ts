// Derived views over the demo data. Aggregators (dashboard, reports, assistant, calendar)
// read through these so every screen shows the same numbers — mirroring how the real
// aggregators will call owning modules' services instead of keeping their own copies.

import { differenceInCalendarDays, parseISO } from "date-fns"
import type { TaskStatus } from "@/types/enums"
import { clientById, clients } from "./clients"
import { engagements } from "./engagements"
import { balanceDue, invoices, isInvoiceOverdue } from "./invoices"
import { complianceTypes } from "./services"
import { isOpen, isOverdue, tasks, type DemoTask } from "./tasks"

export function openTasks(): DemoTask[] {
  return tasks.filter(isOpen)
}

export function overdueTasks(now = new Date()): DemoTask[] {
  return tasks.filter((t) => isOverdue(t, now))
}

export function tasksDueWithin(days: number, now = new Date()): DemoTask[] {
  return tasks.filter((t) => {
    if (!isOpen(t)) return false
    const diff = differenceInCalendarDays(parseISO(t.dueDate), now)
    return diff >= 0 && diff <= days
  })
}

export function taskStatusCounts(): { status: TaskStatus; count: number }[] {
  const order: TaskStatus[] = ["COMPLETED", "UNDER_REVIEW", "IN_PROGRESS", "WAITING_ON_CLIENT", "TODO"]
  return order.map((status) => ({ status, count: tasks.filter((t) => t.status === status).length }))
}

export interface DeadlineGroup {
  key: string
  name: string
  authority: string
  dueDate: string
  total: number
  completed: number
  assigneeIds: number[]
  clientIds: number[]
}

/** Compliance deadlines grouped by compliance type + due date (what a partner scans each morning). */
export function upcomingComplianceDeadlines(now = new Date(), limit = 6): DeadlineGroup[] {
  const groups = new Map<string, DeadlineGroup>()
  for (const t of tasks) {
    if (!t.complianceCode) continue
    const key = `${t.complianceCode}|${t.dueDate}`
    const type = complianceTypes.find((c) => c.code === t.complianceCode)
    const g = groups.get(key) ?? {
      key,
      name: `${type?.name.replace(/ \((Monthly)\)/, "") ?? t.title}${t.period ? ` · ${formatPeriod(t.period)}` : ""}`,
      authority: t.authority ?? "OTHER",
      dueDate: t.dueDate,
      total: 0,
      completed: 0,
      assigneeIds: [],
      clientIds: [],
    }
    g.total += 1
    if (t.status === "COMPLETED") g.completed += 1
    if (!g.assigneeIds.includes(t.assigneeId)) g.assigneeIds.push(t.assigneeId)
    g.clientIds.push(t.clientId)
    groups.set(key, g)
  }
  // Keep groups that are still upcoming, or past due with at least one unfiled return.
  return [...groups.values()]
    .filter((g) => g.completed < g.total)
    .filter((g) => differenceInCalendarDays(parseISO(g.dueDate), now) >= 0 || tasks.some((t) => `${t.complianceCode}|${t.dueDate}` === g.key && isOverdue(t, now)))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, limit)
}

export function formatPeriod(period: string): string {
  const month = /^(\d{4})-(\d{2})$/.exec(period)
  if (month) {
    const date = new Date(Number(month[1]), Number(month[2]) - 1, 1)
    return date.toLocaleString("en-IN", { month: "short", year: "numeric" })
  }
  const quarter = /^(\d{4})-Q(\d)$/.exec(period)
  if (quarter) return `Q${quarter[2]} FY ${quarter[1]}-${String(Number(quarter[1]) + 1).slice(2)}`
  if (period.startsWith("FY")) return `FY ${period.slice(2)}`
  return period
}

export function activeEngagementCount(): number {
  return engagements.filter((e) => e.status === "ACTIVE").length
}

export interface ReceivableRow {
  clientId: number
  clientName: string
  outstanding: number
  overdue: number
  oldestDueDate: string
}

export function receivablesByClient(now = new Date()): ReceivableRow[] {
  const map = new Map<number, ReceivableRow>()
  for (const inv of invoices) {
    const balance = balanceDue(inv)
    if (inv.status === "DRAFT" || inv.status === "CANCELLED" || balance <= 0) continue
    const row = map.get(inv.clientId) ?? {
      clientId: inv.clientId,
      clientName: clientById(inv.clientId)?.name ?? "—",
      outstanding: 0,
      overdue: 0,
      oldestDueDate: inv.dueDate,
    }
    row.outstanding += balance
    if (isInvoiceOverdue(inv, now)) row.overdue += balance
    if (inv.dueDate < row.oldestDueDate) row.oldestDueDate = inv.dueDate
    map.set(inv.clientId, row)
  }
  return [...map.values()].sort((a, b) => b.outstanding - a.outstanding)
}

export function totalOutstanding(): number {
  return receivablesByClient().reduce((sum, r) => sum + r.outstanding, 0)
}

export interface AgingRow {
  clientName: string
  current: number
  d1_30: number
  d31_60: number
  d61_90: number
  d90Plus: number
  total: number
}

export function receivablesAging(now = new Date()): AgingRow[] {
  const map = new Map<number, AgingRow>()
  for (const inv of invoices) {
    const balance = balanceDue(inv)
    if (inv.status === "DRAFT" || inv.status === "CANCELLED" || balance <= 0) continue
    const row = map.get(inv.clientId) ?? {
      clientName: clientById(inv.clientId)?.name ?? "—",
      current: 0,
      d1_30: 0,
      d31_60: 0,
      d61_90: 0,
      d90Plus: 0,
      total: 0,
    }
    const late = differenceInCalendarDays(now, parseISO(inv.dueDate))
    if (late <= 0) row.current += balance
    else if (late <= 30) row.d1_30 += balance
    else if (late <= 60) row.d31_60 += balance
    else if (late <= 90) row.d61_90 += balance
    else row.d90Plus += balance
    row.total += balance
    map.set(inv.clientId, row)
  }
  return [...map.values()].sort((a, b) => b.total - a.total)
}

export function clientStatusCounts() {
  return {
    ALL: clients.length,
    ACTIVE: clients.filter((c) => c.status === "ACTIVE").length,
    ONBOARDING: clients.filter((c) => c.status === "ONBOARDING").length,
    INACTIVE: clients.filter((c) => c.status === "INACTIVE").length,
  }
}
