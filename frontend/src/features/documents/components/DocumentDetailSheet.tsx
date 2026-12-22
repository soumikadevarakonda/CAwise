import { Download, ScanText, ShieldCheck, ShieldX } from "lucide-react"
import { Link } from "react-router"
import { AiBadge } from "@/components/common/AiBadge"
import { DetailList } from "@/components/common/DetailList"
import { StatusBadge } from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { clientById } from "@/demo/clients"
import { categoryLabels, type DemoDocument } from "@/demo/documents"
import { memberById } from "@/demo/team"
import { formatDate, formatFileSize } from "@/lib/format"
import { previewAction } from "@/lib/preview"

export function DocumentDetailSheet({ doc, onOpenChange }: { doc: DemoDocument | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Sheet open={!!doc} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 sm:max-w-lg">
        {doc && (
          <>
            <SheetHeader className="border-b">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={doc.verificationStatus} />
                <span className="text-xs text-muted-foreground">{categoryLabels[doc.category]}</span>
              </div>
              <SheetTitle className="text-lg">{doc.title}</SheetTitle>
              <SheetDescription>
                <Link to={`/clients/${doc.clientId}?tab=documents`} onClick={() => onOpenChange(false)} className="font-medium text-primary hover:underline">
                  {clientById(doc.clientId)?.name}
                </Link>
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto p-4">
              <DetailList
                items={[
                  { label: "File", value: doc.fileName },
                  { label: "Size", value: formatFileSize(doc.sizeBytes) },
                  { label: "Uploaded", value: formatDate(doc.uploadedAt) },
                  { label: "Uploaded by", value: memberById(doc.uploadedById).name },
                  { label: "Financial year", value: doc.financialYear ?? "—" },
                  { label: "AI analysis", value: <StatusBadge status={doc.aiStatus} /> },
                ]}
              />
              {doc.ai ? (
                <div className="rounded-xl border border-ai/20 bg-ai-soft/50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-[13px] font-semibold">AI summary</p>
                    <AiBadge />
                  </div>
                  <p className="text-[13px] leading-relaxed text-foreground/80">{doc.ai.summary}</p>
                  <Button asChild variant="link" className="mt-1 h-auto px-0 text-ai">
                    <Link to={`/document-intelligence?doc=${doc.id}`} onClick={() => onOpenChange(false)}>
                      <ScanText /> Open extracted fields
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-4 text-[13px] text-muted-foreground">
                  {doc.aiStatus === "NOT_REQUESTED" && doc.category === "AADHAAR"
                    ? "Aadhaar documents are excluded from AI processing by default for privacy."
                    : doc.aiStatus === "FAILED"
                      ? "AI analysis failed for this file (image too blurry). It can be retried once the AI service is connected."
                      : doc.aiStatus === "NOT_SUPPORTED"
                        ? "This file type is stored but not supported for AI extraction."
                        : "AI analysis is in progress for this document."}
                </div>
              )}
            </div>
            <SheetFooter className="flex-row flex-wrap justify-end border-t">
              <Button variant="outline" onClick={() => previewAction("Download document", "Phase 6 (document storage)")}>
                <Download /> Download
              </Button>
              {doc.verificationStatus === "PENDING" && (
                <>
                  <Button variant="outline" className="text-danger hover:text-danger" onClick={() => previewAction("Reject document", "Phase 6")}>
                    <ShieldX /> Reject
                  </Button>
                  <Button onClick={() => previewAction("Verify document", "Phase 6")}>
                    <ShieldCheck /> Verify
                  </Button>
                </>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
