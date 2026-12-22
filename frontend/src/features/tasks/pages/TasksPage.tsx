import { AlertTriangle, CalendarClock, CheckCircle2, Kanban, List, ListChecks, Plus, Wand2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { SearchInput } from "@/components/common/SearchInput"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clientById } from "@/demo/clients"
import { openTasks, overdueTasks, tasksDueWithin } from "@/demo/selectors"
import { isOverdue, tasks, type DemoTask } from "@/demo/tasks"
import { team } from "@/demo/team"
import { previewAction } from "@/lib/preview"
import type { Authority } from "@/types/enums"
import { TaskBoard } from "../components/TaskBoard"
import { TaskDetailSheet } from "../components/TaskDetailSheet"
import { TasksTable } from "../components/TasksTable"

const authorityOptions: { value: Authority | "ALL" | "GENERAL"; label: string }[] = [
  { value: "ALL", label: "All types" },
  { value: "GST", label: "GST" },
  { value: "INCOME_TAX", label: "Income Tax" },
  { value: "TDS", label: "TDS" },
  { value: "ROC", label: "ROC / MCA" },
  { value: "GENERAL", label: "General tasks" },
]

export default function TasksPage() {
  const [params, setParams] = useSearchParams()
  const view = params.get("view") === "board" ? "board" : "list"
  const [query, setQuery] = useState("")
  const [assignee, setAssignee] = useState("ALL")
  const [authority, setAuthority] = useState<string>("ALL")
  const [overdueOnly, setOverdueOnly] = useState(false)
  const [selected, setSelected] = useState<DemoTask | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter((t) => {
      if (assignee !== "ALL" && t.assigneeId !== Number(assignee)) return false
      if (authority === "GENERAL" && t.authority) return false
      if (authority !== "ALL" && authority !== "GENERAL" && t.authority !== authority) return false
      if (overdueOnly && !isOverdue(t)) return false
      if (!q) return true
      return t.title.toLowerCase().includes(q) || (clientById(t.clientId)?.name.toLowerCase().includes(q) ?? false)
    })
  }, [query, assignee, authority, overdueOnly])

  const completed = tasks.filter((t) => t.status === "COMPLETED").length

  return (
    <>
      <PageHeader
        title="Tasks & compliance"
        description="Every statutory filing and work item across clients — generated from engagements, assigned to your team and tracked to filing."
        badge={<DemoDataBadge />}
        actions={
          <>
            <Button variant="outline" size="lg" onClick={() => previewAction("Generate compliance tasks", "Phase 5")}>
              <Wand2 /> Generate compliance
            </Button>
            <Button size="lg" onClick={() => previewAction("Create task", "Phase 5")}>
              <Plus /> New task
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Open tasks" value={openTasks().length} icon={ListChecks} hint="across all clients" />
        <KpiCard label="Overdue" value={overdueTasks().length} icon={AlertTriangle} tone="danger" hint="past statutory due date" />
        <KpiCard label="Due in 7 days" value={tasksDueWithin(7).length} icon={CalendarClock} tone="warning" hint="needs attention this week" />
        <KpiCard label="Completed" value={completed} icon={CheckCircle2} tone="success" hint="filed with acknowledgement" />
      </div>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search task or client…" />
          <Select value={authority} onValueChange={setAuthority}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-40" aria-label="Compliance type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {authorityOptions.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={assignee} onValueChange={setAssignee}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-44" aria-label="Assignee">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Everyone</SelectItem>
              {team
                .filter((m) => m.active)
                .map((m) => (
                  <SelectItem key={m.id} value={String(m.id)}>
                    {m.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <div className="flex h-9 items-center gap-2 rounded-lg border bg-card px-3">
            <Switch id="overdue-only" checked={overdueOnly} onCheckedChange={setOverdueOnly} />
            <Label htmlFor="overdue-only" className="text-[13px] font-medium">
              Overdue only
            </Label>
          </div>
        </div>
        <Tabs value={view} onValueChange={(v) => setParams(v === "list" ? {} : { view: v }, { replace: true })}>
          <TabsList className="h-9 bg-muted">
            <TabsTrigger value="list" className="px-3">
              <List /> List
            </TabsTrigger>
            <TabsTrigger value="board" className="px-3">
              <Kanban /> Board
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === "list" ? <TasksTable data={filtered} onRowClick={setSelected} pageSize={12} /> : <TaskBoard data={filtered} onOpen={setSelected} />}

      <TaskDetailSheet task={selected} onOpenChange={(o) => !o && setSelected(null)} />
    </>
  )
}
