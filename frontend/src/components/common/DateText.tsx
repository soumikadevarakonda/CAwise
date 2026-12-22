import { formatDate, formatRelativeDays } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Absolute date with optional relative hint ("in 3 days"). */
export function DateText({ value, relative, className }: { value: string; relative?: boolean; className?: string }) {
  return (
    <span className={cn("tabular", className)}>
      {formatDate(value)}
      {relative && <span className="ml-1.5 text-muted-foreground">· {formatRelativeDays(value)}</span>}
    </span>
  )
}
