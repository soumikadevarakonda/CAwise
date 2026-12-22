import { BookOpenCheck, Building, Calculator, FileCheck2, Landmark, MessagesSquare, Plus, Receipt, Scale } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Link } from "react-router"
import { CurrencyText } from "@/components/common/CurrencyText"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { StatusBadge } from "@/components/common/StatusBadge"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { engagements } from "@/demo/engagements"
import { complianceTypes, services, type ServiceOffering } from "@/demo/services"
import { previewAction } from "@/lib/preview"
import type { ServiceCategory } from "@/types/enums"

const categoryMeta: Record<ServiceCategory, { label: string; icon: typeof Receipt }> = {
  GST: { label: "GST", icon: Receipt },
  INCOME_TAX: { label: "Income Tax", icon: Landmark },
  TDS: { label: "TDS", icon: Scale },
  AUDIT: { label: "Audit", icon: FileCheck2 },
  ROC: { label: "ROC", icon: Building },
  ACCOUNTING: { label: "Accounting", icon: Calculator },
  ADVISORY: { label: "Advisory", icon: MessagesSquare },
}

const frequencyLabel = { ONE_TIME: "One-time", MONTHLY: "per month", QUARTERLY: "per quarter", ANNUAL: "per year" } as const

export default function ServicesPage() {
  const [category, setCategory] = useState<ServiceCategory | "ALL">("ALL")
  const [dialogOpen, setDialogOpen] = useState(false)
  const shown = services.filter((s) => category === "ALL" || s.category === category)
  const categories = [...new Set(services.map((s) => s.category))]

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setDialogOpen(false)
    previewAction("Add service to catalogue", "Phase 4 (services & engagements API)")
  }

  return (
    <>
      <PageHeader
        title="Services"
        description="The firm's service catalogue. Each service defines default fees, billing frequency, SAC code and the statutory compliances it generates."
        badge={<DemoDataBadge />}
        actions={
          <Button size="lg" onClick={() => setDialogOpen(true)}>
            <Plus /> Add service
          </Button>
        }
      />

      <Tabs value={category} onValueChange={(v) => setCategory(v as ServiceCategory | "ALL")} className="mb-5">
        <div className="overflow-x-auto">
          <TabsList className="h-9 bg-muted">
            <TabsTrigger value="ALL" className="px-3">All</TabsTrigger>
            {categories.map((c) => (
              <TabsTrigger key={c} value={c} className="px-3">
                {categoryMeta[c].label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((s) => (
          <ServiceCard key={s.code} service={s} />
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add service</DialogTitle>
            <DialogDescription>New services appear in the engagement picker and can be mapped to compliance types.</DialogDescription>
          </DialogHeader>
          <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="svc-name">Service name</Label>
              <Input id="svc-name" required placeholder="e.g. Transfer Pricing Study" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="svc-fee">Default fee (₹)</Label>
                <Input id="svc-fee" type="number" min={0} placeholder="25000" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="svc-sac">SAC code</Label>
                <Input id="svc-sac" placeholder="998231" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="svc-desc">Description</Label>
              <Textarea id="svc-desc" rows={3} placeholder="What's included in this service" />
            </div>
          </form>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="service-form">
              Add service
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function ServiceCard({ service: s }: { service: ServiceOffering }) {
  const meta = categoryMeta[s.category]
  const Icon = meta.icon
  const linked = complianceTypes.filter((c) => c.serviceCode === s.code)
  const active = engagements.filter((e) => e.serviceCode === s.code && e.status === "ACTIVE").length

  return (
    <article className="flex flex-col rounded-xl border bg-card p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="size-5" />
        </span>
        {s.active ? <StatusBadge status="ACTIVE" /> : <StatusBadge status="INACTIVE" />}
      </div>
      <h2 className="mt-4 text-[15px] font-semibold">{s.name}</h2>
      <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">{s.description}</p>
      <div className="mt-4 flex items-baseline gap-1.5">
        <CurrencyText amount={s.defaultFee} whole className="text-xl font-semibold" />
        <span className="text-xs text-muted-foreground">{frequencyLabel[s.billingFrequency]}</span>
      </div>
      <p className="mt-0.5 text-xs text-muted-foreground">
        SAC {s.sacCode} · GST {s.gstRate}%
      </p>
      <div className="mt-4 min-h-12">
        {linked.length ? (
          <div className="flex flex-wrap gap-1.5">
            {linked.map((c) => (
              <span key={c.code} className="inline-flex items-center gap-1 rounded-md border bg-muted/50 px-1.5 py-0.5 text-[11px] font-medium" title={c.dueRule}>
                <BookOpenCheck className="size-3 text-primary" />
                {c.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No recurring compliances — work is tracked as general tasks.</p>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between border-t pt-3 text-[13px]">
        <span className="text-muted-foreground">
          <span className="font-semibold text-foreground tabular">{active}</span> active engagements
        </span>
        <Link to="/engagements" className="font-medium text-primary hover:underline">
          View
        </Link>
      </div>
    </article>
  )
}
