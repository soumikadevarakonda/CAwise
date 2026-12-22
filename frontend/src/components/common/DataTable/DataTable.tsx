import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { EmptyState } from "../EmptyState"

export interface DataTableColumn<T> {
  id: string
  header: ReactNode
  cell: (row: T) => ReactNode
  /** Provide to make the column sortable. */
  sortValue?: (row: T) => string | number
  className?: string
  headerClassName?: string
  align?: "left" | "right"
}

interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string | number
  onRowClick?: (row: T) => void
  pageSize?: number
  empty?: ReactNode
  initialSort?: { id: string; desc?: boolean }
  className?: string
  /** Accessible label for the table. */
  label: string
}

type SortState = { id: string; desc: boolean } | null

/**
 * Lightweight client-side table (sorting + pagination) for Phase 1A demo data.
 * When server pagination arrives (Phase 3) this component keeps its props and
 * gains controlled `page`/`sort` props backed by URL state.
 */
export function DataTable<T>({
  data,
  columns,
  getRowId,
  onRowClick,
  pageSize = 10,
  empty,
  initialSort,
  className,
  label,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState>(initialSort ? { id: initialSort.id, desc: !!initialSort.desc } : null)
  const [page, setPage] = useState(0)

  const sorted = useMemo(() => {
    const column = sort && columns.find((c) => c.id === sort.id)
    if (!column?.sortValue || !sort) return data
    const getter = column.sortValue
    return [...data].sort((a, b) => {
      const av = getter(a)
      const bv = getter(b)
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv))
      return sort.desc ? -cmp : cmp
    })
  }, [data, columns, sort])

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const rows = sorted.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
  const from = sorted.length === 0 ? 0 : currentPage * pageSize + 1
  const to = Math.min(sorted.length, (currentPage + 1) * pageSize)

  function toggleSort(id: string) {
    setSort((prev) => (prev?.id !== id ? { id, desc: false } : prev.desc ? null : { id, desc: true }))
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border bg-card shadow-xs", className)}>
      <Table aria-label={label}>
        <TableHeader>
          <TableRow className="bg-muted/60 hover:bg-muted/60">
            {columns.map((col) => {
              const active = sort?.id === col.id
              return (
                <TableHead
                  key={col.id}
                  className={cn(
                    "h-10 px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
                    col.align === "right" && "text-right",
                    col.headerClassName,
                  )}
                  aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}
                >
                  {col.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.id)}
                      className={cn(
                        "inline-flex items-center gap-1 uppercase hover:text-foreground",
                        col.align === "right" && "flex-row-reverse",
                        active && "text-foreground",
                      )}
                    >
                      {col.header}
                      {active ? (
                        sort.desc ? <ArrowDown className="size-3.5" /> : <ArrowUp className="size-3.5" />
                      ) : (
                        <ChevronsUpDown className="size-3.5 opacity-50" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length}>
                {empty ?? <EmptyState title="No records found" description="Try adjusting your search or filters." compact />}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow
                key={getRowId(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(onRowClick && "cursor-pointer")}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.id}
                    className={cn("h-14 px-4 text-[13px]", col.align === "right" && "text-right", col.className)}
                  >
                    {col.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {sorted.length > pageSize && (
        <div className="flex items-center justify-between gap-3 border-t px-4 py-2.5 text-[13px] text-muted-foreground">
          <span className="tabular">
            Showing <span className="font-medium text-foreground">{from}–{to}</span> of{" "}
            <span className="font-medium text-foreground">{sorted.length}</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span className="mr-2 hidden tabular sm:inline">
              Page {currentPage + 1} of {pageCount}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 0}
              aria-label="Previous page"
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= pageCount - 1}
              aria-label="Next page"
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
