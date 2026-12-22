// Static analytics series for the Phase 1A dashboard and reports.
// Live values will come from /api/dashboard/* (Phase 9).

export const revenueTrend = [
  { month: "Jun", invoiced: 362000, collected: 318000 },
  { month: "Jul", invoiced: 418000, collected: 371000 },
  { month: "Aug", invoiced: 446000, collected: 402000 },
  { month: "Sep", invoiced: 612000, collected: 488000 },
  { month: "Oct", invoiced: 734000, collected: 561000 },
  { month: "Nov", invoiced: 528000, collected: 436000 },
]

export interface ActivityItem {
  id: number
  actorId: number
  action: string
  target: string
  link: string
  at: string
  kind: "task" | "document" | "invoice" | "client" | "ai"
}

export const recentActivity: ActivityItem[] = [
  { id: 1, actorId: 4, action: "submitted for review", target: "MGT-7 · Deccan Agro Foods", link: "/tasks", at: "2026-11-25T17:45:00", kind: "task" },
  { id: 2, actorId: 6, action: "uploaded", target: "Purchase invoice — Reliance Polymers", link: "/documents", at: "2026-11-26T08:55:00", kind: "document" },
  { id: 3, actorId: 1, action: "recorded a payment of ₹10,620 from", target: "Pixelcraft Studios LLP", link: "/invoices", at: "2026-11-24T14:21:00", kind: "invoice" },
  { id: 4, actorId: 2, action: "onboarded new client", target: "Aarav Mehta", link: "/clients/11", at: "2026-11-18T11:30:00", kind: "client" },
  { id: 5, actorId: 3, action: "filed GSTR-3B with ARN for", target: "Sai Krupa Medical Stores", link: "/tasks", at: "2026-11-20T18:10:00", kind: "task" },
]

export interface Insight {
  id: number
  tone: "danger" | "warning" | "info" | "success"
  title: string
  detail: string
  link: string
  cta: string
}

export const dailyInsights: Insight[] = [
  { id: 1, tone: "danger", title: "MGT-7 deadline is close", detail: "3 of 4 company returns due 29 Nov are not filed yet. Malabar Spices hasn't started.", link: "/tasks", cta: "Review tasks" },
  { id: 2, tone: "warning", title: "Receivables are concentrated", detail: "Bharat Auto, Malabar Spices and Deccan Agro make up 58% of outstanding fees (₹7.4 L).", link: "/invoices", cta: "View invoices" },
  { id: 3, tone: "info", title: "Ananya's GST queue is heavy", detail: "She has 9 open GST tasks this month. Consider moving 2–3 GSTR-1 filings to Rohan.", link: "/tasks", cta: "Rebalance" },
]

/** Workload per staff member (open tasks / overdue). */
export const workload = [
  { name: "Ananya", open: 9, overdue: 1 },
  { name: "Sneha", open: 6, overdue: 1 },
  { name: "Rohan", open: 6, overdue: 0 },
  { name: "Arjun", open: 4, overdue: 1 },
  { name: "Priya", open: 2, overdue: 0 },
]

export const revenueByService = [
  { service: "Statutory Audit", amount: 1240000 },
  { service: "GST Returns", amount: 684000 },
  { service: "Bookkeeping", amount: 512000 },
  { service: "Tax Audit", amount: 405000 },
  { service: "ITR Filing", amount: 268000 },
  { service: "ROC Filing", amount: 198000 },
  { service: "TDS Returns", amount: 172000 },
]

export const staffProductivity = [
  { name: "Sneha Kulkarni", assigned: 64, completed: 58, onTime: 54 },
  { name: "Ananya Rao", assigned: 82, completed: 71, onTime: 63 },
  { name: "Rohan Desai", assigned: 49, completed: 42, onTime: 40 },
  { name: "CA Arjun Nair", assigned: 38, completed: 33, onTime: 31 },
  { name: "CA Priya Iyer", assigned: 21, completed: 19, onTime: 19 },
]
