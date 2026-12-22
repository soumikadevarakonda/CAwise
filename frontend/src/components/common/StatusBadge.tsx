import { cn } from "@/lib/utils"
import { statusLabel, statusTone, toneClasses, type Tone } from "./status"

interface StatusBadgeProps {
  status: string
  label?: string
  tone?: Tone
  className?: string
  dot?: boolean
}

export function StatusBadge({ status, label, tone, className, dot = true }: StatusBadgeProps) {
  const t = toneClasses[tone ?? statusTone(status)]
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        t.badge,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} aria-hidden />}
      {label ?? statusLabel(status)}
    </span>
  )
}
