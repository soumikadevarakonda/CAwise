import { Archive, ArrowLeft, Building2, Eye, EyeOff, FileSignature, FolderOpen, ListChecks, Mail, MoreHorizontal, Pencil, Phone, Plus, Receipt, Wallet } from "lucide-react"
import { useState } from "react"
import { Link, useParams, useSearchParams } from "react-router"
import { ConfirmDialog } from "@/components/common/ConfirmDialog"
import { CurrencyText } from "@/components/common/CurrencyText"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { DetailList } from "@/components/common/DetailList"
import { EmptyState } from "@/components/common/EmptyState"
import { KpiCard } from "@/components/common/KpiCard"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clientById, entityTypeLabels } from "@/demo/clients"
import { documents, type DemoDocument } from "@/demo/documents"
import { engagementsForClient } from "@/demo/engagements"
import { balanceDue, invoicesForClient, type DemoInvoice } from "@/demo/invoices"
import { serviceByCode } from "@/demo/services"
import { isOpen, isOverdue, tasksForClient, type DemoTask } from "@/demo/tasks"
import { memberById } from "@/demo/team"
import { formatDate, maskIdentifier } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import { DocumentDetailSheet } from "@/features/documents/components/DocumentDetailSheet"
import { DocumentsTable } from "@/features/documents/components/DocumentsTable"
import { EngagementsTable } from "@/features/engagements/components/EngagementsTable"
import { InvoicePreviewSheet } from "@/features/invoices/components/InvoicePreviewSheet"
import { InvoicesTable } from "@/features/invoices/components/InvoicesTable"
import { TaskDetailSheet } from "@/features/tasks/components/TaskDetailSheet"
import { TasksTable } from "@/features/tasks/components/TasksTable"

const TABS = ["overview", "engagements", "tasks", "documents", "invoices"] as const
type Tab = (typeof TABS)[number]

export default function ClientDetailPage() {
  const { clientId } = useParams()
  const client = clientById(Number(clientId))
  const [params, setParams] = useSearchParams()
  const [revealIds, setRevealIds] = useState(false)
  const [task, setTask] = useState<DemoTask | null>(null)
  const [doc, setDoc] = useState<DemoDocument | null>(null)
  const [invoice, setInvoice] = useState<DemoInvoice | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)

  if (!client) {
    return (
      <>
        <PageHeader title="Client not found" crumbs={[{ label: "Not found" }]} />
        <div className="rounded-xl border bg-card">
          <EmptyState
            icon={Building2}
            title="We couldn't find that client"
            description="It may have been archived, or the link is incorrect."
            action={
              <Button asChild variant="outline">
                <Link to="/clients">
                  <ArrowLeft /> Back to clients
                </Link>
              </Button>
            }
          />
        </div>
      </>
    )
  }

  const tabParam = params.get("tab") as Tab | null
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : "overview"
  const clientEngagements = engagementsForClient(client.id)
  const clientTasks = tasksForClient(client.id)
  const clientDocs = documents.filter((d) => d.clientId === client.id)
  const clientInvoices = invoicesForClient(client.id)
  const outstanding = clientInvoices.reduce((s, i) => s + (i.status === "DRAFT" ? 0 : balanceDue(i)), 0)
  const rm = memberById(client.relationshipManagerId)
  const openClientTasks = clientTasks.filter(isOpen)

  return (
    <>
      <PageHeader
        title={client.name}
        crumbs={[{ label: client.name }]}
        badge={<DemoDataBadge />}
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => previewAction("Edit client", "Phase 3")}>
              <Pencil /> Edit
            </Button>
            <Button size="lg" onClick={() => previewAction("Create task for this client", "Phase 5")}>
              <Plus /> New task
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon-lg" aria-label="More actions">
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onSelect={() => previewAction("Upload document", "Phase 6")}>
                  <FolderOpen /> Upload document
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => previewAction("Create invoice", "Phase 7")}>
                  <Receipt /> Create invoice
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setArchiveOpen(true)}>
                  <Archive /> Archive client
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />

      {/* Header card */}
      <section className="mb-4 rounded-xl border bg-card p-5 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-lg font-semibold text-primary ring-1 ring-primary/10">
              {client.name
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </span>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={client.status} />
                <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">{entityTypeLabels[client.entityType]}</span>
                <span className="text-xs text-muted-foreground">
                  {client.code} · Client since {formatDate(client.onboardedOn)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Building2 className="size-3.5" />
                  {client.city}, {client.state}
                </span>
                <span className="flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  {client.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="size-3.5" />
                  +91 {client.phone.slice(0, 5)} {client.phone.slice(5)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <IdentifierPill label="PAN" value={revealIds ? client.pan : maskIdentifier(client.pan)} />
            <IdentifierPill label="GSTIN" value={client.gstin ? (revealIds ? client.gstin : maskIdentifier(client.gstin)) : "Not registered"} />
            <Button variant="ghost" size="sm" onClick={() => setRevealIds((v) => !v)} aria-pressed={revealIds}>
              {revealIds ? <EyeOff /> : <Eye />} {revealIds ? "Hide" : "Reveal"}
            </Button>
          </div>
        </div>
      </section>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active engagements" value={clientEngagements.filter((e) => e.status === "ACTIVE").length} icon={FileSignature} tone="info" hint={`${clientEngagements.length} total for FY 2026-27`} />
        <KpiCard label="Open tasks" value={openClientTasks.length} icon={ListChecks} tone="warning" hint={`${clientTasks.filter((t) => isOverdue(t)).length} overdue`} />
        <KpiCard label="Documents" value={clientDocs.length} icon={FolderOpen} hint={`${clientDocs.filter((d) => d.verificationStatus === "PENDING").length} pending review`} />
        <KpiCard label="Outstanding" value={<CurrencyText amount={outstanding} compact />} icon={Wallet} tone={outstanding > 0 ? "danger" : "success"} hint={`${clientInvoices.length} invoices this FY`} />
      </div>

      <Tabs value={tab} onValueChange={(v) => setParams(v === "overview" ? {} : { tab: v }, { replace: true })}>
        <div className="mb-4 overflow-x-auto border-b">
          <TabsList variant="line" className="h-10 gap-2">
            <TabsTrigger value="overview" className="px-2">Overview</TabsTrigger>
            <TabsTrigger value="engagements" className="px-2">
              Engagements <Count n={clientEngagements.length} />
            </TabsTrigger>
            <TabsTrigger value="tasks" className="px-2">
              Tasks <Count n={clientTasks.length} />
            </TabsTrigger>
            <TabsTrigger value="documents" className="px-2">
              Documents <Count n={clientDocs.length} />
            </TabsTrigger>
            <TabsTrigger value="invoices" className="px-2">
              Invoices <Count n={clientInvoices.length} />
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          <div className="grid gap-4 lg:grid-cols-3">
            <section className="rounded-xl border bg-card p-5 shadow-xs lg:col-span-2">
              <h2 className="mb-4 text-[15px] font-semibold">Business details</h2>
              <DetailList
                items={[
                  { label: "Legal name", value: client.name },
                  { label: "Constitution", value: entityTypeLabels[client.entityType] },
                  { label: "PAN", value: <span className="font-mono">{revealIds ? client.pan : maskIdentifier(client.pan)}</span> },
                  { label: "GSTIN", value: <span className="font-mono">{client.gstin ? (revealIds ? client.gstin : maskIdentifier(client.gstin)) : "Not registered"}</span> },
                  { label: "State (GST code)", value: `${client.state} (${client.stateCode})` },
                  { label: "Contact person", value: client.contactPerson },
                  { label: "Email", value: client.email },
                  { label: "Mobile", value: `+91 ${client.phone}` },
                ]}
              />
            </section>
            <section className="space-y-4">
              <div className="rounded-xl border bg-card p-5 shadow-xs">
                <h2 className="mb-3 text-[15px] font-semibold">Relationship manager</h2>
                <div className="flex items-center gap-3">
                  <UserAvatar name={rm.name} size="lg" />
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">{rm.name}</p>
                    <p className="text-xs text-muted-foreground">{rm.designation}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{rm.email}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border bg-card p-5 shadow-xs">
                <h2 className="mb-3 text-[15px] font-semibold">Subscribed services</h2>
                <ul className="space-y-2">
                  {client.services.map((code) => {
                    const s = serviceByCode(code)
                    return (
                      <li key={code} className="flex items-center justify-between gap-3 text-[13px]">
                        <span className="font-medium">{s.name}</span>
                        <span className="text-xs text-muted-foreground capitalize">{s.billingFrequency.replace("_", " ").toLowerCase()}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          </div>
        </TabsContent>

        <TabsContent value="engagements">
          {clientEngagements.length ? <EngagementsTable data={clientEngagements} hideClient /> : <EmptyBlock title="No engagements yet" />}
        </TabsContent>
        <TabsContent value="tasks">
          {clientTasks.length ? <TasksTable data={clientTasks} hideClient onRowClick={setTask} /> : <EmptyBlock title="No tasks for this client" />}
        </TabsContent>
        <TabsContent value="documents">
          {clientDocs.length ? <DocumentsTable data={clientDocs} hideClient onRowClick={setDoc} /> : <EmptyBlock title="No documents uploaded" />}
        </TabsContent>
        <TabsContent value="invoices">
          {clientInvoices.length ? <InvoicesTable data={clientInvoices} hideClient onRowClick={setInvoice} /> : <EmptyBlock title="No invoices raised" />}
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title={`Archive ${client.name}?`}
        description="Archived clients are hidden from lists and pickers. Their engagements, documents and invoices are kept for records."
        confirmLabel="Archive"
        destructive
        onConfirm={() => previewAction("Archive client", "Phase 3")}
      />
      <TaskDetailSheet task={task} onOpenChange={(o) => !o && setTask(null)} />
      <DocumentDetailSheet doc={doc} onOpenChange={(o) => !o && setDoc(null)} />
      <InvoicePreviewSheet invoice={invoice} onOpenChange={(o) => !o && setInvoice(null)} />
    </>
  )
}

function IdentifierPill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 text-xs">
      <span className="font-medium text-muted-foreground">{label}</span>
      <span className="font-mono font-semibold tracking-tight">{value}</span>
    </span>
  )
}

function Count({ n }: { n: number }) {
  return <span className="rounded-full bg-muted px-1.5 text-[11px] text-muted-foreground tabular">{n}</span>
}

function EmptyBlock({ title }: { title: string }) {
  return (
    <div className="rounded-xl border bg-card">
      <EmptyState title={title} description="Records will appear here as work progresses for this client." />
    </div>
  )
}
