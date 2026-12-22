import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ChartCardProps {
  title: string
  description?: ReactNode
  action?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
}

/** Card shell shared by every chart and analytics panel. */
export function ChartCard({ title, description, action, footer, children, className, contentClassName }: ChartCardProps) {
  return (
    <section className={cn("flex flex-col rounded-xl border bg-card shadow-xs", className)}>
      <header className="flex items-start justify-between gap-4 px-5 pt-5">
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
          {description && <p className="text-[13px] text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
      <div className={cn("flex-1 px-5 pt-4 pb-5", contentClassName)}>{children}</div>
      {footer && <footer className="border-t px-5 py-3 text-[13px] text-muted-foreground">{footer}</footer>}
    </section>
  )
}

/** Shared Recharts tooltip so every chart looks identical. */
export function ChartTooltip({
  active,
  payload,
  label,
  formatter,
}: {
  active?: boolean
  payload?: ReadonlyArray<{
    name?: string | number
    value?: number | string | ReadonlyArray<number | string>
    color?: string
    dataKey?: unknown
  }>
  label?: string | number
  formatter?: (value: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-40 rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg">
      {label !== undefined && <p className="mb-1.5 font-semibold text-foreground">{label}</p>}
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={String(item.dataKey ?? item.name)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
              {item.name}
            </span>
            <span className="font-medium text-foreground tabular">
              {formatter && typeof item.value === "number" ? formatter(item.value) : String(item.value ?? "")}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
