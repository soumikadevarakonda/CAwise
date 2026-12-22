import { RotateCcw } from "lucide-react"
import { isRouteErrorResponse, useRouteError } from "react-router"
import { ErrorState } from "@/components/common/ErrorState"
import { LogoMark } from "@/components/layout/Logo"

/** Last-resort error screen for failures outside page boundaries (e.g. in the shell itself). */
export function RootErrorPage() {
  const error = useRouteError()
  const detail = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : "An unexpected error occurred."
  if (import.meta.env.DEV) console.error(error)
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6">
      <LogoMark className="size-10" />
      <div className="w-full max-w-md rounded-xl border bg-card shadow-xs">
        <ErrorState title="CAWise hit a problem" description={detail} onRetry={() => window.location.reload()} />
      </div>
      <a href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
        <RotateCcw className="size-3.5" /> Back to dashboard
      </a>
    </div>
  )
}
