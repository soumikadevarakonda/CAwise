import { serviceShortLabel } from "@/demo/services"

export function ServiceChips({ codes, max = 3 }: { codes: string[]; max?: number }) {
  const shown = codes.slice(0, max)
  const rest = codes.length - shown.length
  return (
    <div className="flex flex-wrap gap-1">
      {shown.map((code) => (
        <span key={code} className="rounded-md border bg-muted/60 px-1.5 py-0.5 text-[11px] font-medium text-foreground/80">
          {serviceShortLabel[code] ?? code}
        </span>
      ))}
      {rest > 0 && (
        <span className="rounded-md px-1 py-0.5 text-[11px] font-medium text-muted-foreground" title={codes.slice(max).map((c) => serviceShortLabel[c] ?? c).join(", ")}>
          +{rest}
        </span>
      )}
    </div>
  )
}
