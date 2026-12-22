import { BarChart3, Clock, Download, ShieldCheck, Users } from "lucide-react"
import { useSearchParams } from "react-router"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ChartCard, ChartTooltip } from "@/components/common/ChartCard"
import { CurrencyText } from "@/components/common/CurrencyText"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { revenueByService, staffProductivity } from "@/demo/dashboard"
import { receivablesAging } from "@/demo/selectors"
import { tasks } from "@/demo/tasks"
import { complianceTypes } from "@/demo/services"
import { downloadText, toCsv } from "@/lib/download"
import { formatINR, formatINRCompact } from "@/lib/format"
import { toast } from "sonner"

const REPORTS = [
  { value: "revenue", label: "Revenue", icon: BarChart3 },
  { value: "aging", label: "Receivables aging", icon: Clock },
  { value: "compliance", label: "Compliance status", icon: ShieldCheck },
  { value: "productivity", label: "Staff productivity", icon: Users },
] as const

function exportCsv(name: string, headers: string[], rows: (string | number)[][]) {
  downloadText(`cawise-${name}-sample.csv`, toCsv(headers, rows))
  toast.success("CSV exported", { description: "Contains the sample data shown on screen." })
}

export default function ReportsPage() {
  const [params, setParams] = useSearchParams()
  const tab = REPORTS.some((r) => r.value === params.get("report")) ? (params.get("report") as string) : "revenue"

  return (
    <>
      <PageHeader
        title="Reports & analytics"
        description="Firm-level reports for partners and managers. Every report can be exported to CSV for Excel."
        badge={<DemoDataBadge />}
      />
      <Tabs value={tab} onValueChange={(v) => setParams(v === "revenue" ? {} : { report: v }, { replace: true })}>
        <div className="mb-5 overflow-x-auto border-b">
          <TabsList variant="line" className="h-10 gap-3">
            {REPORTS.map((r) => (
              <TabsTrigger key={r.value} value={r.value} className="px-1">
                <r.icon /> {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="revenue">
          <RevenueReport />
        </TabsContent>
        <TabsContent value="aging">
          <AgingReport />
        </TabsContent>
        <TabsContent value="compliance">
          <ComplianceReport />
        </TabsContent>
        <TabsContent value="productivity">
          <ProductivityReport />
        </TabsContent>
      </Tabs>
    </>
  )
}

function ExportButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <Download /> Export CSV
    </Button>
  )
}

function RevenueReport() {
  const total = revenueByService.reduce((s, r) => s + r.amount, 0)
  return (
    <ChartCard
      title="Revenue by service · FY 2026-27 (YTD)"
      description={`${formatINR(total, { whole: true })} invoiced, excluding GST`}
      action={<ExportButton onClick={() => exportCsv("revenue-by-service", ["Service", "Invoiced (INR)", "Share %"], revenueByService.map((r) => [r.service, r.amount, ((r.amount / total) * 100).toFixed(1)]))} />}
    >
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 560, height: 320 }}>
            <BarChart data={revenueByService} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 8 }} barCategoryGap="28%">
              <CartesianGrid horizontal={false} stroke="var(--border)" />
              <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v: number) => formatINRCompact(v)} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis type="category" dataKey="service" tickLine={false} axisLine={false} width={110} tick={{ fill: "var(--foreground)", fontSize: 12 }} />
              <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.7 }} content={(p) => <ChartTooltip {...p} formatter={(v) => formatINR(v, { whole: true })} />} />
              <Bar dataKey="amount" name="Invoiced" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Table aria-label="Revenue by service">
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead className="text-right">Invoiced</TableHead>
              <TableHead className="text-right">Share</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {revenueByService.map((r) => (
              <TableRow key={r.service}>
                <TableCell className="font-medium">{r.service}</TableCell>
                <TableCell className="text-right">
                  <CurrencyText amount={r.amount} whole />
                </TableCell>
                <TableCell className="text-right text-muted-foreground tabular">{((r.amount / total) * 100).toFixed(1)}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right">
                <CurrencyText amount={total} whole />
              </TableCell>
              <TableCell className="text-right tabular">100%</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </ChartCard>
  )
}

function AgingReport() {
  const rows = receivablesAging()
  const sum = (k: "current" | "d1_30" | "d31_60" | "d61_90" | "d90Plus" | "total") => rows.reduce((s, r) => s + r[k], 0)
  const buckets = [
    { label: "Not yet due", value: sum("current") },
    { label: "1–30 days", value: sum("d1_30") },
    { label: "31–60 days", value: sum("d31_60") },
    { label: "61–90 days", value: sum("d61_90") },
    { label: "90+ days", value: sum("d90Plus") },
  ]
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {buckets.map((b, i) => (
          <div key={b.label} className="rounded-xl border bg-card p-4 shadow-xs">
            <p className="text-xs font-medium text-muted-foreground">{b.label}</p>
            <p className={`mt-1 text-xl font-semibold tabular ${i >= 2 && b.value > 0 ? "text-danger" : ""}`}>{formatINRCompact(b.value)}</p>
          </div>
        ))}
      </div>
      <ChartCard
        title="Receivables aging by client"
        description={`As of today · ${formatINR(sum("total"), { whole: true })} outstanding`}
        contentClassName="px-0 pb-0"
        action={
          <ExportButton
            onClick={() =>
              exportCsv(
                "receivables-aging",
                ["Client", "Not yet due", "1-30", "31-60", "61-90", "90+", "Total"],
                rows.map((r) => [r.clientName, r.current, r.d1_30, r.d31_60, r.d61_90, r.d90Plus, r.total]),
              )
            }
          />
        }
      >
        <Table aria-label="Receivables aging">
          <TableHeader>
            <TableRow className="bg-muted/60">
              <TableHead className="pl-5">Client</TableHead>
              {["Not yet due", "1–30", "31–60", "61–90", "90+", "Total"].map((h) => (
                <TableHead key={h} className="text-right last:pr-5">
                  {h}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.clientName}>
                <TableCell className="pl-5 font-medium">{r.clientName}</TableCell>
                {[r.current, r.d1_30, r.d31_60, r.d61_90, r.d90Plus].map((v, i) => (
                  <TableCell key={i} className={`text-right tabular ${v === 0 ? "text-muted-foreground/50" : i >= 2 ? "font-medium text-danger" : ""}`}>
                    {v === 0 ? "—" : formatINR(v, { whole: true })}
                  </TableCell>
                ))}
                <TableCell className="pr-5 text-right font-semibold">
                  <CurrencyText amount={r.total} whole />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ChartCard>
    </div>
  )
}

function ComplianceReport() {
  const rows = complianceTypes
    .map((c) => {
      const list = tasks.filter((t) => t.complianceCode === c.code)
      return { name: c.name, authority: c.authority, total: list.length, completed: list.filter((t) => t.status === "COMPLETED").length }
    })
    .filter((r) => r.total > 0)
  return (
    <ChartCard
      title="Compliance status · FY 2026-27"
      description="Filing completion by compliance type"
      contentClassName="px-0 pb-0"
      action={<ExportButton onClick={() => exportCsv("compliance-status", ["Compliance", "Authority", "Total", "Filed", "Pending"], rows.map((r) => [r.name, r.authority, r.total, r.completed, r.total - r.completed]))} />}
    >
      <Table aria-label="Compliance status">
        <TableHeader>
          <TableRow className="bg-muted/60">
            <TableHead className="pl-5">Compliance</TableHead>
            <TableHead>Authority</TableHead>
            <TableHead className="text-right">Filed</TableHead>
            <TableHead className="text-right">Pending</TableHead>
            <TableHead className="w-56 pr-5">Completion</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => {
            const pct = Math.round((r.completed / r.total) * 100)
            return (
              <TableRow key={r.name}>
                <TableCell className="pl-5 font-medium">{r.name}</TableCell>
                <TableCell className="text-muted-foreground">{r.authority.replace("_", " ")}</TableCell>
                <TableCell className="text-right tabular">{r.completed}</TableCell>
                <TableCell className="text-right tabular">{r.total - r.completed}</TableCell>
                <TableCell className="pr-5">
                  <span className="flex items-center gap-3">
                    <Progress value={pct} className="h-1.5" aria-label={`${pct}% filed`} />
                    <span className="w-9 text-right text-xs text-muted-foreground tabular">{pct}%</span>
                  </span>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </ChartCard>
  )
}

function ProductivityReport() {
  return (
    <ChartCard
      title="Staff productivity · FY 2026-27 (YTD)"
      description="Tasks completed and completed on or before the due date"
      action={
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex" aria-label="Legend">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-1" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-2" /> On time
            </span>
          </div>
          <ExportButton onClick={() => exportCsv("staff-productivity", ["Team member", "Assigned", "Completed", "On time", "On-time %"], staffProductivity.map((s) => [s.name, s.assigned, s.completed, s.onTime, Math.round((s.onTime / s.completed) * 100)]))} />
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 560, height: 288 }}>
            <BarChart data={staffProductivity.map((s) => ({ ...s, short: s.name.replace(/^CA /, "").split(" ")[0] }))} barGap={2} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="short" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} width={32} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.7 }} content={(p) => <ChartTooltip {...p} formatter={(v) => `${v} tasks`} />} />
              <Bar dataKey="completed" name="Completed" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="onTime" name="On time" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Table aria-label="Staff productivity">
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead className="text-right">Done</TableHead>
              <TableHead className="text-right">On-time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staffProductivity.map((s) => (
              <TableRow key={s.name}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-right tabular">
                  {s.completed}/{s.assigned}
                </TableCell>
                <TableCell className="text-right font-medium tabular">{Math.round((s.onTime / s.completed) * 100)}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </ChartCard>
  )
}
