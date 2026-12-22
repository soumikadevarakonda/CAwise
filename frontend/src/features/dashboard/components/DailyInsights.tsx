import { AlertTriangle, ArrowRight, Info, MessageSquareText, Sparkles, TrendingUp } from "lucide-react"
import { Link } from "react-router"
import { AiBadge } from "@/components/common/AiBadge"
import { Button } from "@/components/ui/button"
import { dailyInsights, type Insight } from "@/demo/dashboard"
import { cn } from "@/lib/utils"

const toneMeta: Record<Insight["tone"], { icon: typeof Info; className: string }> = {
  danger: { icon: AlertTriangle, className: "bg-danger-soft text-danger" },
  warning: { icon: TrendingUp, className: "bg-warning-soft text-warning" },
  info: { icon: Info, className: "bg-info-soft text-info" },
  success: { icon: Info, className: "bg-success-soft text-success" },
}

export function DailyInsights() {
  return (
    <section className="relative flex flex-col overflow-hidden rounded-xl border border-ai/20 bg-card shadow-xs">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ai-soft to-transparent" aria-hidden />
      <header className="relative flex items-start justify-between gap-3 px-5 pt-5">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-ai text-white shadow-sm shadow-ai/30">
            <Sparkles className="size-[18px]" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight">Daily insights</h2>
            <p className="text-xs text-muted-foreground">Prepared for you at 8:00 AM</p>
          </div>
        </div>
        <AiBadge />
      </header>
      <ul className="relative flex-1 space-y-2.5 px-5 pt-4 pb-4">
        {dailyInsights.map((insight) => {
          const meta = toneMeta[insight.tone]
          const Icon = meta.icon
          return (
            <li key={insight.id} className="rounded-lg border bg-card p-3 transition-colors hover:border-ai/30">
              <div className="flex gap-3">
                <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md", meta.className)}>
                  <Icon className="size-3.5" />
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-[13px] font-semibold">{insight.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{insight.detail}</p>
                  <Link to={insight.link} className="inline-flex items-center gap-1 text-xs font-medium text-ai hover:underline">
                    {insight.cta} <ArrowRight className="size-3" />
                  </Link>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <footer className="relative flex items-center justify-between gap-3 border-t bg-ai-soft/40 px-5 py-3">
        <p className="text-[11px] text-muted-foreground">Sample insights · Gemini-generated from live data in Phase 8</p>
        <Button asChild size="sm" variant="outline" className="border-ai/30 text-ai hover:bg-ai-soft hover:text-ai">
          <Link to="/assistant">
            <MessageSquareText /> Ask
          </Link>
        </Button>
      </footer>
    </section>
  )
}
