import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { CalendarDays, ChevronLeft, ChevronRight, IndianRupee } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusBadge } from "@/components/common/StatusBadge"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { buildCalendarEvents, kindMeta, type CalendarEvent, type EventKind } from "../events"

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const ALL_KINDS = Object.keys(kindMeta) as EventKind[]

export default function CalendarPage() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selected, setSelected] = useState<Date>(() => new Date())
  const [kinds, setKinds] = useState<EventKind[]>(ALL_KINDS)
  const events = useMemo(() => buildCalendarEvents(), [])

  const visible = events.filter((e) => kinds.includes(e.kind))
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  })
  const eventsOn = (day: Date) => visible.filter((e) => isSameDay(parseISO(e.date), day))
  const selectedEvents = eventsOn(selected)
  const monthCount = visible.filter((e) => isSameMonth(parseISO(e.date), month)).length

  function toggleKind(kind: EventKind) {
    setKinds((list) => (list.includes(kind) ? list.filter((k) => k !== kind) : [...list, kind]))
  }

  function goToday() {
    const now = new Date()
    setMonth(startOfMonth(now))
    setSelected(now)
  }

  return (
    <>
      <PageHeader
        title="Compliance calendar"
        description="Statutory deadlines and invoice due dates, projected live from tasks and invoices — never stored twice."
        badge={<DemoDataBadge />}
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="rounded-xl border bg-card shadow-xs">
          <header className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
                <ChevronRight />
              </Button>
              <h2 className="ml-1 text-base font-semibold" aria-live="polite">
                {format(month, "MMMM yyyy")}
              </h2>
              <span className="text-xs text-muted-foreground">· {monthCount} deadlines</span>
            </div>
            <Button variant="outline" onClick={goToday}>
              Today
            </Button>
          </header>

          <div className="grid grid-cols-7 border-b bg-muted/40 text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const dayEvents = eventsOn(day)
              const inMonth = isSameMonth(day, month)
              const isSelected = isSameDay(day, selected)
              const hasOverdue = dayEvents.some((e) => e.overdue)
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => setSelected(day)}
                  aria-pressed={isSelected}
                  aria-label={`${format(day, "d MMMM")}: ${dayEvents.length} deadlines`}
                  className={cn(
                    "group relative flex min-h-16 flex-col gap-1 border-r border-b p-1.5 text-left transition-colors last:border-r-0 sm:min-h-28 sm:p-2 [&:nth-child(7n)]:border-r-0",
                    inMonth ? "bg-card hover:bg-muted/50" : "bg-muted/30 text-muted-foreground",
                    isSelected && "bg-primary-soft/60 ring-2 ring-primary ring-inset hover:bg-primary-soft/60",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-xs font-medium tabular",
                      isToday(day) && "bg-primary font-semibold text-white",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {/* Mobile: dots. Desktop: chips. */}
                  <span className="flex flex-wrap gap-0.5 sm:hidden">
                    {dayEvents.slice(0, 4).map((e) => (
                      <span key={e.id} className="size-1.5 rounded-full" style={{ backgroundColor: kindMeta[e.kind].color }} />
                    ))}
                  </span>
                  <span className="hidden w-full space-y-1 sm:block">
                    {dayEvents.slice(0, 2).map((e) => (
                      <EventChip key={e.id} event={e} />
                    ))}
                    {dayEvents.length > 2 && <span className="block px-1 text-[11px] font-medium text-muted-foreground">+{dayEvents.length - 2} more</span>}
                  </span>
                  {hasOverdue && <span className="absolute top-2 right-2 size-1.5 rounded-full bg-danger" aria-hidden />}
                </button>
              )
            })}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-xl border bg-card shadow-xs">
            <header className="border-b px-4 py-3">
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">{isToday(selected) ? "Today" : format(selected, "EEEE")}</p>
              <h2 className="text-base font-semibold">{format(selected, "d MMMM yyyy")}</h2>
            </header>
            <div className="max-h-[420px] space-y-2 overflow-y-auto p-3">
              {selectedEvents.length === 0 ? (
                <EmptyState icon={CalendarDays} title="No deadlines" description="Pick another day to see its filings and dues." compact />
              ) : (
                selectedEvents.map((e) => (
                  <Link
                    key={e.id}
                    to={e.sourceType === "TASK" ? "/tasks" : "/invoices"}
                    className="block rounded-lg border p-3 transition-colors hover:border-primary/30 hover:bg-muted/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                        <span className="size-2 rounded-full" style={{ backgroundColor: kindMeta[e.kind].color }} />
                        {kindMeta[e.kind].label}
                      </span>
                      {e.overdue ? <StatusBadge status="OVERDUE" /> : <StatusBadge status={e.status} />}
                    </div>
                    <p className="mt-1.5 text-[13px] font-semibold">{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.clientName}</p>
                  </Link>
                ))
              )}
            </div>
          </section>

          <section className="rounded-xl border bg-card p-4 shadow-xs">
            <h2 className="mb-3 text-[13px] font-semibold">Show</h2>
            <div className="space-y-2.5">
              {ALL_KINDS.map((k) => (
                <label key={k} className="flex cursor-pointer items-center justify-between gap-2 text-[13px]">
                  <span className="flex items-center gap-2.5">
                    <Checkbox checked={kinds.includes(k)} onCheckedChange={() => toggleKind(k)} />
                    {k === "INVOICE" ? <IndianRupee className="size-3.5 text-muted-foreground" /> : <span className="size-2.5 rounded-sm" style={{ backgroundColor: kindMeta[k].color }} />}
                    {kindMeta[k].label}
                  </span>
                  <span className="text-xs text-muted-foreground tabular">{events.filter((e) => e.kind === k).length}</span>
                </label>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </>
  )
}

function EventChip({ event: e }: { event: CalendarEvent }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1 truncate rounded border-l-[3px] bg-muted/70 px-1.5 py-0.5 text-[11px] leading-tight font-medium text-foreground",
        e.kind === "INVOICE" && "border-dashed bg-transparent ring-1 ring-border",
        e.overdue && "bg-danger-soft text-danger",
      )}
      style={{ borderLeftColor: kindMeta[e.kind].color }}
      title={`${e.title} · ${e.clientName}`}
    >
      {e.kind === "INVOICE" && <IndianRupee className="size-2.5 shrink-0" />}
      <span className="truncate">{e.kind === "INVOICE" ? e.clientName : e.title.replace(/ · .*/, "")}</span>
    </span>
  )
}
