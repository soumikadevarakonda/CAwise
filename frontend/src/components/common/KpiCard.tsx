import type { LucideIcon } from "lucide-react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router"
import { Area, AreaChart, ResponsiveContainer } from "recharts"
import { cn } from "@/lib/utils"
import { toneClasses, type Tone } from "./status"

interface KpiCardProps {
  label: string
  value: ReactNode
  icon: LucideIcon
  tone?: Tone
  delta?: { value: string; direction: "up" | "down"; positive?: boolean }
  hint?: ReactNode
  trend?: number[]
  to?: string
  className?: string
}

export function KpiCard({ label, value, icon: Icon, tone = "primary", delta, hint, trend, to, className }: KpiCardProps) {
  const toneCls = toneClasses[tone]
  const positive = delta ? (delta.positive ?? delta.direction === "up") : true
  const body = (
    <div
      className={cn(
        "group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-xl border bg-card p-5 shadow-xs transition-shadow",
        to && "hover:shadow-md hover:ring-1 hover:ring-primary/15",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
          <p className="text-[28px] leading-none font-semibold tracking-tight tabular">{value}</p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset", toneCls.badge)}>
          <Icon className="size-5" />
        </span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {delta && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold",
                positive ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
              )}
            >
              {delta.direction === "up" ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {delta.value}
            </span>
          )}
          {hint && <span className="truncate text-muted-foreground">{hint}</span>}
        </div>
        {trend && trend.length > 1 && (
          <div className="h-9 w-24 shrink-0" aria-hidden>
            <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 96, height: 36 }}>
              <AreaChart data={trend.map((v, i) => ({ i, v }))} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={`kpi-${label.replace(/\W/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke="var(--chart-1)"
                  strokeWidth={1.75}
                  fill={`url(#kpi-${label.replace(/\W/g, "")})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
  return to ? (
    <Link to={to} className="block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
      {body}
    </Link>
  ) : (
    body
  )
}
