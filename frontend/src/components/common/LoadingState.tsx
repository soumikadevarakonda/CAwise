import { Skeleton } from "@/components/ui/skeleton"

/** Skeleton presets. `page` is used as the Suspense fallback for lazy routes. */
export function LoadingState({ variant = "page" }: { variant?: "page" | "table" | "cards" }) {
  if (variant === "table") {
    return (
      <div className="space-y-2" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-9 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }
  if (variant === "cards") {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true" aria-label="Loading">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-8 w-72" />
      </div>
      <LoadingState variant="cards" />
      <Skeleton className="h-80 w-full rounded-xl" />
    </div>
  )
}
