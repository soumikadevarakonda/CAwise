import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

/** Violet marker for AI-generated content. Violet is reserved for AI features. */
export function AiBadge({ label = "AI", className }: { label?: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center gap-1 rounded-full bg-ai-soft px-2 text-[11px] font-semibold text-ai ring-1 ring-ai/20 ring-inset",
        className,
      )}
    >
      <Sparkles className="size-3" />
      {label}
    </span>
  )
}
