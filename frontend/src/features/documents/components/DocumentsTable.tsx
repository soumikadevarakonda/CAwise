import { FileImage, FileText } from "lucide-react"
import { Link } from "react-router"
import { DataTable, type DataTableColumn } from "@/components/common/DataTable/DataTable"
import { StatusBadge } from "@/components/common/StatusBadge"
import { clientById } from "@/demo/clients"
import { categoryLabels, type DemoDocument } from "@/demo/documents"
import { memberById } from "@/demo/team"
import { formatDate, formatFileSize } from "@/lib/format"

export function DocumentsTable({
  data,
  hideClient,
  onRowClick,
  pageSize,
}: {
  data: DemoDocument[]
  hideClient?: boolean
  onRowClick?: (doc: DemoDocument) => void
  pageSize?: number
}) {
  const columns: DataTableColumn<DemoDocument>[] = [
    {
      id: "title",
      header: "Document",
      sortValue: (d) => d.title,
      cell: (d) => {
        const Icon = d.contentType === "application/pdf" ? FileText : FileImage
        return (
          <div className="flex min-w-56 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{d.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {d.fileName} · {formatFileSize(d.sizeBytes)}
              </p>
            </div>
          </div>
        )
      },
    },
    ...(hideClient
      ? []
      : [
          {
            id: "client",
            header: "Client",
            sortValue: (d: DemoDocument) => clientById(d.clientId)?.name ?? "",
            cell: (d: DemoDocument) => (
              <Link to={`/clients/${d.clientId}?tab=documents`} onClick={(e) => e.stopPropagation()} className="font-medium hover:text-primary hover:underline">
                {clientById(d.clientId)?.name}
              </Link>
            ),
          },
        ]),
    { id: "category", header: "Category", sortValue: (d) => categoryLabels[d.category], cell: (d) => <span className="whitespace-nowrap text-foreground/80">{categoryLabels[d.category]}</span> },
    {
      id: "uploaded",
      header: "Uploaded",
      sortValue: (d) => d.uploadedAt,
      cell: (d) => (
        <div className="whitespace-nowrap">
          <p className="tabular">{formatDate(d.uploadedAt)}</p>
          <p className="text-xs text-muted-foreground">by {memberById(d.uploadedById).name.replace(/^CA /, "")}</p>
        </div>
      ),
    },
    {
      id: "ai",
      header: "AI analysis",
      sortValue: (d) => d.aiStatus,
      cell: (d) => <StatusBadge status={d.aiStatus} tone={d.aiStatus === "COMPLETED" ? "ai" : undefined} label={d.aiStatus === "COMPLETED" ? (d.ai?.flags.some((f) => f.type !== "INFO") ? "Needs attention" : "Extracted") : undefined} />,
    },
    { id: "verification", header: "Verification", sortValue: (d) => d.verificationStatus, cell: (d) => <StatusBadge status={d.verificationStatus} /> },
  ]
  return (
    <DataTable
      label="Documents"
      data={data}
      columns={columns}
      getRowId={(d) => d.id}
      onRowClick={onRowClick}
      initialSort={{ id: "uploaded", desc: true }}
      pageSize={pageSize}
    />
  )
}
