import { Clock3 } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Inline banner explaining which phase makes a preview functional. */
export function PhaseNotice({
  phase,
  children,
  tone = "primary",
  className,
}: {
  phase: string
  children: ReactNode
  tone?: "primary" | "ai"
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-[13px]",
        tone === "ai" ? "border-ai/20 bg-ai-soft/70 text-ai" : "border-primary/15 bg-primary-soft/70 text-primary",
        className,
      )}
    >
      <Clock3 className="mt-0.5 size-4 shrink-0" />
      <p className="text-foreground/80">
        <span className={cn("mr-1 font-semibold", tone === "ai" ? "text-ai" : "text-primary")}>Coming in {phase}.</span>
        {children}
      </p>
    </div>
  )
}
