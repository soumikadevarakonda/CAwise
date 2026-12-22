import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartCard, ChartTooltip } from "@/components/common/ChartCard"
import { workload } from "@/demo/dashboard"

export function WorkloadChart() {
  const data = workload.map((w) => ({ ...w, onTrack: w.open - w.overdue }))
  return (
    <ChartCard
      title="Team workload"
      description="Open tasks per team member"
      action={
        <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-label="Legend">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-chart-1" /> On track
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-danger" /> Overdue
          </span>
        </div>
      }
    >
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 360, height: 224 }}>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 0 }} barCategoryGap="30%">
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis type="number" tickLine={false} axisLine={false} allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={64} tick={{ fill: "var(--foreground)", fontSize: 12 }} />
            <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.7 }} content={(props) => <ChartTooltip {...props} formatter={(v) => `${v} tasks`} />} />
            <Bar dataKey="onTrack" name="On track" stackId="a" fill="var(--chart-1)" stroke="var(--card)" strokeWidth={2} radius={[4, 0, 0, 4]} />
            <Bar dataKey="overdue" name="Overdue" stackId="a" fill="var(--danger)" stroke="var(--card)" strokeWidth={2} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
