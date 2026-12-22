import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Label/value grid used by detail sheets and profile cards. */
export function DetailList({ items, className, columns = 2 }: { items: { label: string; value: ReactNode }[]; className?: string; columns?: 1 | 2 }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-4", columns === 2 && "sm:grid-cols-2", className)}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{item.label}</dt>
          <dd className="mt-1 text-[13px] font-medium break-words text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
