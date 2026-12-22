import type { NotificationType } from "@/types/enums"

export interface DemoNotification {
  id: number
  type: NotificationType
  title: string
  message: string
  link: string
  createdAt: string
  read: boolean
}

export const notificationsSeed: DemoNotification[] = [
  { id: 1, type: "TASK_OVERDUE", title: "GSTR-3B overdue", message: "Shree Ganesh Textiles · GSTR-3B Oct 2026 was due on 20 Nov.", link: "/tasks", createdAt: "2026-11-26T08:00:00", read: false },
  { id: 2, type: "DOCUMENT_ANALYSIS_COMPLETED", title: "AI flagged a PAN mismatch", message: "Deccan Agro Foods · PAN Card — Director needs review.", link: "/document-intelligence?doc=302", createdAt: "2026-11-24T16:02:00", read: false },
  { id: 3, type: "TASK_DUE_SOON", title: "MGT-7 due in 3 days", message: "4 company annual returns are due on 29 Nov.", link: "/calendar", createdAt: "2026-11-26T08:00:00", read: false },
  { id: 4, type: "PAYMENT_RECEIVED", title: "Payment received", message: "Pixelcraft Studios LLP paid ₹10,620 against MIA/2026-27/0122 via NEFT.", link: "/invoices", createdAt: "2026-11-24T14:21:00", read: false },
  { id: 5, type: "TASK_SUBMITTED_FOR_REVIEW", title: "Ready for review", message: "Sneha Kulkarni submitted MGT-7 · Deccan Agro Foods for review.", link: "/tasks", createdAt: "2026-11-25T17:45:00", read: true },
  { id: 6, type: "INVOICE_OVERDUE", title: "Invoice overdue", message: "Bharat Auto Components · MIA/2026-27/0112 (₹3,54,000) is 42 days overdue.", link: "/invoices", createdAt: "2026-11-26T08:00:00", read: true },
  { id: 7, type: "DOCUMENT_UPLOADED", title: "New document uploaded", message: "Rohan Desai uploaded PAN Card — Director for Deccan Agro Foods.", link: "/documents", createdAt: "2026-11-24T16:01:00", read: true },
  { id: 8, type: "TASK_ASSIGNED", title: "Task assigned to you", message: "Advance Tax Q3 computation · Bharat Auto Components.", link: "/tasks", createdAt: "2026-11-23T10:05:00", read: true },
]
