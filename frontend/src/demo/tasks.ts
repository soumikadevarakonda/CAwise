import { differenceInCalendarDays, parseISO } from "date-fns"
import type { Authority, TaskPriority, TaskStatus } from "@/types/enums"

export interface DemoTask {
  id: number
  title: string
  clientId: number
  complianceCode: string | null
  authority: Authority | null
  period: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeId: number
  dueDate: string
  comments: number
}

type Row = [title: string, clientId: number, compliance: string | null, authority: Authority | null, period: string | null, status: TaskStatus, priority: TaskPriority, assignee: number, due: string, comments: number]

const rows: Row[] = [
  ["GSTR-3B · Oct 2026", 6, "GSTR3B_M", "GST", "2026-10", "WAITING_ON_CLIENT", "URGENT", 6, "2026-11-20", 4],
  ["GSTR-3B · Oct 2026", 14, "GSTR3B_M", "GST", "2026-10", "COMPLETED", "HIGH", 6, "2026-11-20", 1],
  ["GSTR-3B · Oct 2026", 1, "GSTR3B_M", "GST", "2026-10", "COMPLETED", "HIGH", 4, "2026-11-20", 0],
  ["Reply to GST notice ASMT-10", 8, null, "GST", null, "IN_PROGRESS", "URGENT", 3, "2026-11-25", 6],
  ["MGT-7 Annual Return · FY 2025-26", 2, "MGT7", "ROC", "FY2025-26", "UNDER_REVIEW", "HIGH", 4, "2026-11-29", 3],
  ["MGT-7 Annual Return · FY 2025-26", 10, "MGT7", "ROC", "FY2025-26", "IN_PROGRESS", "HIGH", 5, "2026-11-29", 2],
  ["MGT-7 Annual Return · FY 2025-26", 7, "MGT7", "ROC", "FY2025-26", "TODO", "HIGH", 5, "2026-11-29", 0],
  ["MGT-7 Annual Return · FY 2025-26", 13, "MGT7", "ROC", "FY2025-26", "COMPLETED", "HIGH", 4, "2026-11-29", 2],
  ["Bank reconciliation · Oct 2026", 23, null, null, null, "IN_PROGRESS", "MEDIUM", 5, "2026-11-28", 0],
  ["Collect KYC & PAN for onboarding", 11, null, null, null, "WAITING_ON_CLIENT", "MEDIUM", 4, "2026-11-30", 1],
  ["Engagement letter & KYC", 20, null, null, null, "TODO", "MEDIUM", 2, "2026-12-02", 0],
  ["Monthly MIS report · Nov 2026", 10, null, null, null, "TODO", "LOW", 5, "2026-12-07", 0],
  ["GSTR-1 · Nov 2026", 1, "GSTR1_M", "GST", "2026-11", "TODO", "MEDIUM", 6, "2026-12-11", 0],
  ["GSTR-1 · Nov 2026", 2, "GSTR1_M", "GST", "2026-11", "IN_PROGRESS", "MEDIUM", 6, "2026-12-11", 1],
  ["GSTR-1 · Nov 2026", 19, "GSTR1_M", "GST", "2026-11", "TODO", "MEDIUM", 6, "2026-12-11", 0],
  ["GSTR-1 · Nov 2026", 24, "GSTR1_M", "GST", "2026-11", "TODO", "MEDIUM", 4, "2026-12-11", 0],
  ["Advance Tax Q3 computation", 5, "ADV_TAX", "INCOME_TAX", "2026-Q3", "TODO", "HIGH", 3, "2026-12-15", 0],
  ["Advance Tax Q3 computation", 3, "ADV_TAX", "INCOME_TAX", "2026-Q3", "IN_PROGRESS", "HIGH", 3, "2026-12-15", 2],
  ["Advance Tax Q3 computation", 13, "ADV_TAX", "INCOME_TAX", "2026-Q3", "TODO", "URGENT", 3, "2026-12-15", 0],
  ["GSTR-3B · Nov 2026", 1, "GSTR3B_M", "GST", "2026-11", "TODO", "MEDIUM", 4, "2026-12-20", 0],
  ["GSTR-3B · Nov 2026", 7, "GSTR3B_M", "GST", "2026-11", "TODO", "MEDIUM", 6, "2026-12-20", 0],
  ["GSTR-3B · Nov 2026", 22, "GSTR3B_M", "GST", "2026-11", "TODO", "MEDIUM", 6, "2026-12-20", 0],
  ["GSTR-9 Annual Return · FY 2025-26", 2, "GSTR9", "GST", "FY2025-26", "IN_PROGRESS", "HIGH", 6, "2026-12-31", 2],
  ["GSTR-9 Annual Return · FY 2025-26", 13, "GSTR9", "GST", "FY2025-26", "TODO", "HIGH", 6, "2026-12-31", 0],
  ["GSTR-9 Annual Return · FY 2025-26", 4, "GSTR9", "GST", "FY2025-26", "UNDER_REVIEW", "HIGH", 4, "2026-12-31", 1],
  ["TDS Return 26Q · Q3", 13, "TDS_26Q", "TDS", "2026-Q3", "TODO", "MEDIUM", 5, "2027-01-31", 0],
  ["TDS Return 24Q · Q3", 4, "TDS_24Q", "TDS", "2026-Q3", "TODO", "MEDIUM", 5, "2027-01-31", 0],
  ["Statutory audit planning · FY 2026-27", 7, null, null, null, "TODO", "LOW", 2, "2027-01-15", 0],
  ["GSTR-1 · Oct 2026", 6, "GSTR1_M", "GST", "2026-10", "COMPLETED", "MEDIUM", 6, "2026-11-11", 0],
  ["TDS Return 26Q · Q2", 8, "TDS_26Q", "TDS", "2026-Q2", "COMPLETED", "MEDIUM", 5, "2026-10-31", 1],
  ["AOC-4 Financial Statements · FY 2025-26", 2, "AOC4", "ROC", "FY2025-26", "COMPLETED", "HIGH", 4, "2026-10-30", 3],
  ["ITR · AY 2026-27 (Audit)", 3, "ITR_NON_AUDIT", "INCOME_TAX", "FY2025-26", "COMPLETED", "HIGH", 3, "2026-10-31", 2],
]

export const tasks: DemoTask[] = rows.map((r, i) => ({
  id: 1001 + i,
  title: r[0],
  clientId: r[1],
  complianceCode: r[2],
  authority: r[3],
  period: r[4],
  status: r[5],
  priority: r[6],
  assigneeId: r[7],
  dueDate: r[8],
  comments: r[9],
}))

/** Overdue is always derived, never stored (PROJECT_STRUCTURE.md AD-5). */
export function isOverdue(task: Pick<DemoTask, "dueDate" | "status">, now: Date = new Date()): boolean {
  if (task.status === "COMPLETED" || task.status === "CANCELLED") return false
  return differenceInCalendarDays(parseISO(task.dueDate), now) < 0
}

export function isOpen(task: Pick<DemoTask, "status">): boolean {
  return task.status !== "COMPLETED" && task.status !== "CANCELLED"
}

export function tasksForClient(clientId: number): DemoTask[] {
  return tasks.filter((t) => t.clientId === clientId)
}

export const taskStatusOrder: TaskStatus[] = ["TODO", "IN_PROGRESS", "WAITING_ON_CLIENT", "UNDER_REVIEW", "COMPLETED"]
