import { formatINR, formatINRCompact } from "@/lib/format"
import { cn } from "@/lib/utils"

/** ₹1,25,000.00 in tabular numerals; `compact` renders ₹1.25 L with the full value as a tooltip. */
export function CurrencyText({ amount, compact, whole, className }: { amount: number; compact?: boolean; whole?: boolean; className?: string }) {
  return (
    <span className={cn("tabular", className)} title={compact ? formatINR(amount) : undefined}>
      {compact ? formatINRCompact(amount) : formatINR(amount, { whole })}
    </span>
  )
}
