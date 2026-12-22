import { FileCheck2, FileClock, FolderOpen, ScanText, Upload } from "lucide-react"
import { useMemo, useState } from "react"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { KpiCard } from "@/components/common/KpiCard"
import { SearchInput } from "@/components/common/SearchInput"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { clientById } from "@/demo/clients"
import { categoryLabels, documents, type DemoDocument } from "@/demo/documents"
import type { DocumentCategory, VerificationStatus } from "@/types/enums"
import { DocumentDetailSheet } from "../components/DocumentDetailSheet"
import { DocumentsTable } from "../components/DocumentsTable"
import { UploadDocumentDialog } from "../components/UploadDocumentDialog"

export default function DocumentsPage() {
  const [verification, setVerification] = useState<VerificationStatus | "ALL">("ALL")
  const [category, setCategory] = useState<DocumentCategory | "ALL">("ALL")
  const [query, setQuery] = useState("")
  const [uploadOpen, setUploadOpen] = useState(false)
  const [selected, setSelected] = useState<DemoDocument | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter(
      (d) =>
        (verification === "ALL" || d.verificationStatus === verification) &&
        (category === "ALL" || d.category === category) &&
        (!q || d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q) || (clientById(d.clientId)?.name.toLowerCase().includes(q) ?? false)),
    )
  }, [verification, category, query])

  const pending = documents.filter((d) => d.verificationStatus === "PENDING").length
  const aiDone = documents.filter((d) => d.aiStatus === "COMPLETED").length
  const flagged = documents.filter((d) => d.ai?.flags.some((f) => f.type !== "INFO")).length

  return (
    <>
      <PageHeader
        title="Documents"
        description="Client documents with categories, verification status and AI-extracted information."
        badge={<DemoDataBadge />}
        actions={
          <Button size="lg" onClick={() => setUploadOpen(true)}>
            <Upload /> Upload
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Documents" value={documents.length} icon={FolderOpen} hint="across all clients" />
        <KpiCard label="Pending verification" value={pending} icon={FileClock} tone="warning" hint="awaiting reviewer" />
        <KpiCard label="Verified" value={documents.filter((d) => d.verificationStatus === "VERIFIED").length} icon={FileCheck2} tone="success" hint="ready for use in filings" />
        <KpiCard label="AI analysed" value={aiDone} icon={ScanText} tone="ai" hint={`${flagged} flagged for attention`} to="/document-intelligence" />
      </div>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs value={verification} onValueChange={(v) => setVerification(v as VerificationStatus | "ALL")}>
          <TabsList className="h-9 bg-muted">
            <TabsTrigger value="ALL" className="px-3">All</TabsTrigger>
            <TabsTrigger value="PENDING" className="px-3">Pending</TabsTrigger>
            <TabsTrigger value="VERIFIED" className="px-3">Verified</TabsTrigger>
            <TabsTrigger value="REJECTED" className="px-3">Rejected</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={query} onChange={setQuery} placeholder="Search document or client…" />
          <Select value={category} onValueChange={(v) => setCategory(v as DocumentCategory | "ALL")}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-52" aria-label="Category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All categories</SelectItem>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DocumentsTable data={filtered} onRowClick={setSelected} />

      <UploadDocumentDialog open={uploadOpen} onOpenChange={setUploadOpen} />
      <DocumentDetailSheet doc={selected} onOpenChange={(o) => !o && setSelected(null)} />
    </>
  )
}
