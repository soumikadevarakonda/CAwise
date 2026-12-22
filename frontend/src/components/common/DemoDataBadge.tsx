import { FlaskConical } from "lucide-react"
import { cn } from "@/lib/utils"

/** Marks screens that render static demo data (Phase 1A — no backend connected). */
export function DemoDataBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border border-dashed border-warning/50 bg-warning-soft px-2.5 text-[11px] font-semibold text-warning",
        className,
      )}
      title="This screen shows static sample data. No backend is connected yet."
    >
      <FlaskConical className="size-3" />
      Demo data
    </span>
  )
}
