import { differenceInCalendarDays, format, parseISO } from "date-fns"

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
})

/** ₹1,25,000.00 — Indian digit grouping. */
export function formatINR(amount: number, opts: { whole?: boolean } = {}): string {
  return (opts.whole ? inrWholeFormatter : inrFormatter).format(amount)
}

/** Compact INR for charts and KPIs: ₹4.2 L, ₹1.35 Cr, ₹85K. */
export function formatINRCompact(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount < 0 ? "-" : ""
  if (abs >= 1_00_00_000) return `${sign}₹${trimZeros((abs / 1_00_00_000).toFixed(2))} Cr`
  if (abs >= 1_00_000) return `${sign}₹${trimZeros((abs / 1_00_000).toFixed(2))} L`
  if (abs >= 1_000) return `${sign}₹${trimZeros((abs / 1_000).toFixed(1))}K`
  return `${sign}₹${abs}`
}

function trimZeros(value: string): string {
  return value.replace(/\.0+$|(\.\d*[1-9])0+$/, "$1")
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value)
}

export function toDate(value: string | Date): Date {
  return typeof value === "string" ? parseISO(value) : value
}

/** 26 Nov 2026 */
export function formatDate(value: string | Date): string {
  return format(toDate(value), "dd MMM yyyy")
}

/** 26 Nov */
export function formatShortDate(value: string | Date): string {
  return format(toDate(value), "dd MMM")
}

/** "Today", "Tomorrow", "in 5 days", "3 days ago". */
export function formatRelativeDays(value: string | Date, now: Date = new Date()): string {
  const diff = differenceInCalendarDays(toDate(value), now)
  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  if (diff === -1) return "Yesterday"
  return diff > 0 ? `in ${diff} days` : `${Math.abs(diff)} days ago`
}

export function daysUntil(value: string | Date, now: Date = new Date()): number {
  return differenceInCalendarDays(toDate(value), now)
}

/**
 * Masks statutory identifiers for privacy, keeping a recognisable prefix/suffix.
 * PAN  AABCS1234K      → AAB•••••4K
 * GSTIN 27AABCS1234K1Z5 → 27AAB••••••1Z5
 */
export function maskIdentifier(value: string | null | undefined, visibleStart?: number, visibleEnd?: number): string {
  if (!value) return "—"
  const start = visibleStart ?? (value.length === 15 ? 5 : 3)
  const end = visibleEnd ?? (value.length === 15 ? 3 : 2)
  if (value.length <= start + end) return value
  return value.slice(0, start) + "•".repeat(value.length - start - end) + value.slice(-end)
}

export function initials(name: string): string {
  return name
    .replace(/^(CA|Dr|Mr|Mrs|Ms)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function greeting(now: Date = new Date()): string {
  const hour = now.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}
