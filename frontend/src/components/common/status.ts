// Status → tone/label mapping shared by StatusBadge, charts and boards (PROJECT_STRUCTURE.md §16.2).

export type Tone = "neutral" | "info" | "warning" | "success" | "danger" | "ai" | "primary"

/** Single status → colour mapping for every module (PROJECT_STRUCTURE.md §16.2). */
const toneByStatus: Record<string, Tone> = {
  TODO: "neutral",
  DRAFT: "neutral",
  PROPOSED: "neutral",
  NOT_REQUESTED: "neutral",
  NOT_SUPPORTED: "neutral",
  ONBOARDING: "neutral",
  INACTIVE: "neutral",
  ARCHIVED: "neutral",
  CANCELLED: "neutral",
  IN_PROGRESS: "info",
  ISSUED: "info",
  QUEUED: "info",
  PROCESSING: "info",
  WAITING_ON_CLIENT: "warning",
  UNDER_REVIEW: "warning",
  PARTIALLY_PAID: "warning",
  PENDING: "warning",
  ON_HOLD: "warning",
  DUE_SOON: "warning",
  COMPLETED: "success",
  PAID: "success",
  VERIFIED: "success",
  ACTIVE: "success",
  OVERDUE: "danger",
  REJECTED: "danger",
  FAILED: "danger",
}

const labelOverrides: Record<string, string> = {
  TODO: "To do",
  WAITING_ON_CLIENT: "Waiting on client",
  NOT_REQUESTED: "Not analysed",
  NOT_SUPPORTED: "Not supported",
  PENDING: "Pending review",
  DUE_SOON: "Due soon",
}

export const toneClasses: Record<Tone, { badge: string; dot: string }> = {
  neutral: { badge: "bg-neutral-soft text-neutral ring-neutral/15", dot: "bg-neutral/60" },
  info: { badge: "bg-info-soft text-info ring-info/20", dot: "bg-info" },
  warning: { badge: "bg-warning-soft text-warning ring-warning/25", dot: "bg-warning" },
  success: { badge: "bg-success-soft text-success ring-success/20", dot: "bg-success" },
  danger: { badge: "bg-danger-soft text-danger ring-danger/20", dot: "bg-danger" },
  ai: { badge: "bg-ai-soft text-ai ring-ai/20", dot: "bg-ai" },
  primary: { badge: "bg-primary-soft text-primary ring-primary/20", dot: "bg-primary" },
}

export function statusTone(status: string): Tone {
  return toneByStatus[status] ?? "neutral"
}

export function statusLabel(status: string): string {
  if (labelOverrides[status]) return labelOverrides[status]
  const words = status.toLowerCase().replace(/_/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
