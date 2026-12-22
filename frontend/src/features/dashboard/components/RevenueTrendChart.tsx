import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartCard, ChartTooltip } from "@/components/common/ChartCard"
import { revenueTrend } from "@/demo/dashboard"
import { formatINR, formatINRCompact } from "@/lib/format"

const SERIES = [
  { key: "invoiced", label: "Invoiced", color: "var(--chart-1)" },
  { key: "collected", label: "Collected", color: "var(--chart-2)" },
] as const

export function RevenueTrendChart() {
  const invoiced = revenueTrend.reduce((s, m) => s + m.invoiced, 0)
  const collected = revenueTrend.reduce((s, m) => s + m.collected, 0)
  const rate = Math.round((collected / invoiced) * 100)

  return (
    <ChartCard
      className="h-full"
      contentClassName="flex flex-col"
      title="Monthly revenue"
      description="Invoiced vs collected · last 6 months"
      action={
        <div className="flex items-center gap-4 text-xs text-muted-foreground" aria-label="Legend">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      }
    >
      <div className="mb-4 grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-3">
        <Stat label="Invoiced" value={formatINRCompact(invoiced)} />
        <Stat label="Collected" value={formatINRCompact(collected)} />
        <Stat label="Collection rate" value={`${rate}%`} />
      </div>
      <div className="min-h-64 flex-1">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 256 }}>
          <BarChart data={revenueTrend} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(v: number) => formatINRCompact(v)}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            />
            <Tooltip
              cursor={{ fill: "var(--muted)", opacity: 0.7 }}
              content={(props) => <ChartTooltip {...props} formatter={(v) => formatINR(v, { whole: true })} />}
            />
            {SERIES.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={26} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
      <p className="mt-0.5 text-lg font-semibold tabular">{value}</p>
    </div>
  )
}
