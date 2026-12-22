import { ArrowRight } from "lucide-react"
import { Link } from "react-router"
import { ChartCard } from "@/components/common/ChartCard"
import { CurrencyText } from "@/components/common/CurrencyText"
import { receivablesByClient, totalOutstanding } from "@/demo/selectors"
import { formatINRCompact } from "@/lib/format"

export function TopReceivables() {
  const rows = receivablesByClient().slice(0, 5)
  const total = totalOutstanding()
  const max = rows[0]?.outstanding ?? 1

  return (
    <ChartCard
      title="Outstanding receivables"
      description={`${formatINRCompact(total)} across ${receivablesByClient().length} clients`}
      action={
        <Link to="/invoices" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Invoices <ArrowRight className="size-3.5" />
        </Link>
      }
    >
      <ul className="space-y-3.5">
        {rows.map((r) => (
          <li key={r.clientId}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
              <Link to={`/clients/${r.clientId}`} className="truncate font-medium hover:text-primary hover:underline">
                {r.clientName}
              </Link>
              <CurrencyText amount={r.outstanding} whole className="shrink-0 font-semibold" />
            </div>
            <div className="flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
              <div className="h-full rounded-full bg-chart-1" style={{ width: `${(r.outstanding / max) * 100}%` }} />
            </div>
            {r.overdue > 0 && <p className="mt-1 text-[11px] text-danger">{formatINRCompact(r.overdue)} overdue</p>}
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}
