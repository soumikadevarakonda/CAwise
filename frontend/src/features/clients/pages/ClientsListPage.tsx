import { Eye, FilterX, Plus, Upload } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { SearchInput } from "@/components/common/SearchInput"
import { StatusBadge } from "@/components/common/StatusBadge"
import { UserAvatar } from "@/components/common/UserAvatar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clients, entityTypeLabels, filterClients, type ClientFilters, type DemoClient } from "@/demo/clients"
import { clientStatusCounts } from "@/demo/selectors"
import { memberById, team } from "@/demo/team"
import { maskIdentifier } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import type { ClientStatus, EntityType } from "@/types/enums"
import { ClientFormSheet } from "../components/ClientFormSheet"
import { ServiceChips } from "../components/ServiceChips"

const statusTabs: { value: ClientFilters["status"]; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "ONBOARDING", label: "Onboarding" },
  { value: "INACTIVE", label: "Inactive" },
]

export default function ClientsListPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [entityType, setEntityType] = useState<EntityType | "ALL">("ALL")
  const [rm, setRm] = useState<number | "ALL">("ALL")

  // Search text and status live in the URL so filtered views survive refresh and can be shared.
  const query = params.get("q") ?? ""
  const status = (params.get("status") as ClientStatus | null) ?? "ALL"
  const formOpen = params.get("new") === "1"

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(
    () => filterClients(clients, { query, status, entityType, relationshipManagerId: rm }),
    [query, status, entityType, rm],
  )
  const counts = clientStatusCounts()
  const hasFilters = query || status !== "ALL" || entityType !== "ALL" || rm !== "ALL"

  function clearFilters() {
    setParams(new URLSearchParams(), { replace: true })
    setEntityType("ALL")
    setRm("ALL")
  }

  const columns: DataTableColumn<DemoClient>[] = [
    {
      id: "name",
      header: "Client",
      sortValue: (c) => c.name,
      cell: (c) => (
        <div className="min-w-48">
          <Link to={`/clients/${c.id}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-foreground hover:text-primary">
            {c.name}
          </Link>
          <p className="text-xs text-muted-foreground">
            {c.code} · {c.city}
          </p>
        </div>
      ),
    },
    {
      id: "type",
      header: "Type",
      sortValue: (c) => entityTypeLabels[c.entityType],
      cell: (c) => <span className="text-foreground/80">{entityTypeLabels[c.entityType]}</span>,
    },
    {
      id: "ids",
      header: "PAN / GSTIN",
      cell: (c) => (
        <div className="font-mono text-xs leading-5 tracking-tight">
          <p>{maskIdentifier(c.pan)}</p>
          <p className="text-muted-foreground">{c.gstin ? maskIdentifier(c.gstin) : "Not registered"}</p>
        </div>
      ),
    },
    {
      id: "rm",
      header: "Relationship manager",
      sortValue: (c) => memberById(c.relationshipManagerId).name,
      cell: (c) => {
        const m = memberById(c.relationshipManagerId)
        return (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <UserAvatar name={m.name} size="sm" />
            {m.name}
          </span>
        )
      },
    },
    { id: "services", header: "Services", cell: (c) => <ServiceChips codes={c.services} /> },
    { id: "status", header: "Status", sortValue: (c) => c.status, cell: (c) => <StatusBadge status={c.status} /> },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      cell: (c) => (
        <Button asChild variant="ghost" size="sm" onClick={(e) => e.stopPropagation()}>
          <Link to={`/clients/${c.id}`} aria-label={`View ${c.name}`}>
            <Eye /> View
          </Link>
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Clients"
        description="Your client master — statutory identifiers, relationship managers and subscribed services."
        badge={<DemoDataBadge />}
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => previewAction("Bulk import from Excel", "Phase 3")}>
              <Upload /> Import
            </Button>
            <Button size="lg" onClick={() => updateParam("new", "1")}>
              <Plus /> New client
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs value={status} onValueChange={(v) => updateParam("status", v === "ALL" ? null : v)} className="min-w-0">
          <div className="overflow-x-auto">
          <TabsList className="h-9 bg-muted">
            {statusTabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="px-3">
                {t.label}
                <span className="ml-1 rounded-full bg-background/80 px-1.5 text-[11px] text-muted-foreground tabular">
                  {counts[t.value as keyof typeof counts]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          </div>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={query} onChange={(v) => updateParam("q", v || null)} placeholder="Search name, PAN, GSTIN, city…" />
          <Select value={entityType} onValueChange={(v) => setEntityType(v as EntityType | "ALL")}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-40" aria-label="Entity type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All entity types</SelectItem>
              {Object.entries(entityTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={String(rm)} onValueChange={(v) => setRm(v === "ALL" ? "ALL" : Number(v))}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-44" aria-label="Relationship manager">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All managers</SelectItem>
              {team
                .filter((m) => m.role !== "STAFF")
                .map((m) => (
                  <SelectItem key={m.id} value={String(m.id)}>
                    {m.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters} className="h-9">
              <FilterX /> Clear
            </Button>
          )}
        </div>
      </div>

      <DataTable
        label="Clients"
        data={filtered}
        columns={columns}
        getRowId={(c) => c.id}
        onRowClick={(c) => navigate(`/clients/${c.id}`)}
        initialSort={{ id: "name" }}
        empty={
          <EmptyState
            title="No clients match your filters"
            description="Try a different name, PAN or GSTIN, or clear the filters."
            action={
              <Button variant="outline" onClick={clearFilters}>
                <FilterX /> Clear filters
              </Button>
            }
            compact
          />
        }
      />
      <p className="mt-3 text-xs text-muted-foreground">PAN and GSTIN are masked for privacy. Full identifiers are visible on the client profile to authorised roles.</p>

      <ClientFormSheet open={formOpen} onOpenChange={(o) => updateParam("new", o ? "1" : null)} />
    </>
  )
}
