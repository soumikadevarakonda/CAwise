import { useId } from "react"
import { cn } from "@/lib/utils"

/** CAWise mark: a ledger tick inside a rounded indigo tile. */
export function LogoMark({ className }: { className?: string }) {
  // Unique gradient id per instance: a shared id breaks when the first SVG is display:none.
  const gradientId = `cawise-mark-${useId().replace(/:/g, "")}`
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      <path d="M9 11.5h9M9 16h6" stroke="#fff" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
      <path d="m14.5 21 3.5 3.5L24.5 13" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function Logo({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="shrink-0" />
      {!collapsed && (
        <span className="leading-none">
          <span className="block text-[17px] font-semibold tracking-tight text-white">
            CA<span className="text-indigo-300">Wise</span>
          </span>
          <span className="mt-1 block text-[10px] font-medium tracking-[0.14em] text-sidebar-muted uppercase">Practice OS</span>
        </span>
      )}
    </span>
  )
}
