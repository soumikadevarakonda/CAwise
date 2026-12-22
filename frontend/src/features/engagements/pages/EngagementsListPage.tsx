import { CheckCircle2, FileSignature, PauseCircle, Plus, Wallet } from "lucide-react"
import { useMemo, useState } from "react"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { SearchInput } from "@/components/common/SearchInput"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clientById } from "@/demo/clients"
import { engagements } from "@/demo/engagements"
import { serviceByCode, services } from "@/demo/services"
import { formatINRCompact } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import type { EngagementStatus } from "@/types/enums"
import { EngagementsTable } from "../components/EngagementsTable"

const statusTabs: (EngagementStatus | "ALL")[] = ["ALL", "ACTIVE", "PROPOSED", "ON_HOLD", "COMPLETED"]
const statusTabLabel: Record<string, string> = { ALL: "All", ACTIVE: "Active", PROPOSED: "Proposed", ON_HOLD: "On hold", COMPLETED: "Completed" }

export default function EngagementsListPage() {
  const [status, setStatus] = useState<EngagementStatus | "ALL">("ALL")
  const [service, setService] = useState("ALL")
  const [query, setQuery] = useState("")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return engagements.filter(
      (e) =>
        (status === "ALL" || e.status === status) &&
        (service === "ALL" || e.serviceCode === service) &&
        (!q || clientById(e.clientId)?.name.toLowerCase().includes(q) || serviceByCode(e.serviceCode).name.toLowerCase().includes(q)),
    )
  }, [status, service, query])

  const active = engagements.filter((e) => e.status === "ACTIVE")
  const annualValue = active.reduce((sum, e) => {
    const f = serviceByCode(e.serviceCode).billingFrequency
    return sum + e.feeAmount * (f === "MONTHLY" ? 12 : f === "QUARTERLY" ? 4 : 1)
  }, 0)

  return (
    <>
      <PageHeader
        title="Engagements"
        description="Which client receives which service for which financial year — the source for compliance task generation and billing."
        badge={<DemoDataBadge />}
        actions={
          <Button size="lg" onClick={() => previewAction("Create engagement", "Phase 4")}>
            <Plus /> New engagement
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active engagements" value={active.length} icon={FileSignature} tone="info" hint="FY 2026-27" />
        <KpiCard label="Annual contract value" value={formatINRCompact(annualValue)} icon={Wallet} tone="success" hint="active engagements, annualised" />
        <KpiCard label="Proposed" value={engagements.filter((e) => e.status === "PROPOSED").length} icon={Plus} tone="neutral" hint="awaiting client acceptance" />
        <KpiCard label="On hold / completed" value={engagements.filter((e) => e.status === "ON_HOLD" || e.status === "COMPLETED").length} icon={PauseCircle} tone="warning" hint="not generating tasks" />
      </div>

      <PhaseNotice phase="Phase 4–5" className="mb-4">
        Activating an engagement will automatically generate its statutory compliance tasks (e.g. 12 × GSTR-1 and GSTR-3B for a GST engagement).
      </PhaseNotice>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs value={status} onValueChange={(v) => setStatus(v as EngagementStatus | "ALL")}>
          <div className="overflow-x-auto">
            <TabsList className="h-9 bg-muted">
              {statusTabs.map((s) => (
                <TabsTrigger key={s} value={s} className="px-3">
                  {statusTabLabel[s]}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={query} onChange={setQuery} placeholder="Search client or service…" />
          <Select value={service} onValueChange={setService}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-52" aria-label="Service">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All services</SelectItem>
              {services.map((s) => (
                <SelectItem key={s.code} value={s.code}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <EngagementsTable data={filtered} />
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5 text-success" /> Progress reflects completed vs total compliance tasks for the financial year.
      </p>
    </>
  )
}
