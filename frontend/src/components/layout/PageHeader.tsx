import { ChevronRight, Home } from "lucide-react"
import { Fragment, useEffect, type ReactNode } from "react"
import { Link, useLocation } from "react-router"
import { APP_NAME, findNavMatch } from "@/lib/constants"
import { cn } from "@/lib/utils"

export interface Crumb {
  label: string
  to?: string
}

interface PageHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Extra crumbs appended after the auto-derived "Group › Page" trail. */
  crumbs?: Crumb[]
  actions?: ReactNode
  badge?: ReactNode
  className?: string
  /** Plain-text title for document.title when `title` is not a string. */
  documentTitle?: string
}

/** Consistent page title, description, breadcrumbs and primary actions. */
export function PageHeader({ title, description, crumbs = [], actions, badge, className, documentTitle }: PageHeaderProps) {
  const { pathname } = useLocation()
  const match = findNavMatch(pathname)
  const trail: Crumb[] = match
    ? [{ label: match.group }, { label: match.item.label, to: crumbs.length ? match.item.to : undefined }, ...crumbs]
    : crumbs

  const titleText = documentTitle ?? (typeof title === "string" ? title : undefined)
  useEffect(() => {
    if (titleText) document.title = `${titleText} · ${APP_NAME}`
  }, [titleText])

  return (
    <div className={cn("mb-6 flex flex-col gap-4 sm:mb-7 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0 space-y-1.5">
        {trail.length > 0 && (
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
            <Link to="/dashboard" className="flex items-center hover:text-foreground" aria-label="Home">
              <Home className="size-3.5" />
            </Link>
            {trail.map((crumb, i) => (
              <Fragment key={`${crumb.label}-${i}`}>
                <ChevronRight className="size-3 opacity-60" />
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-foreground">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className={cn(i === trail.length - 1 && "font-medium text-foreground/80")}>{crumb.label}</span>
                )}
              </Fragment>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {badge}
        </div>
        {description && <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
