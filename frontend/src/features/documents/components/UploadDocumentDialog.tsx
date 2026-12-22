import { Sparkles } from "lucide-react"
import { useState } from "react"
import { FileDropzone } from "@/components/common/FileDropzone"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { clients } from "@/demo/clients"
import { categoryLabels } from "@/demo/documents"
import { previewAction } from "@/lib/preview"

export function UploadDocumentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [files, setFiles] = useState<File[]>([])
  const [analyze, setAnalyze] = useState(true)

  function close(next: boolean) {
    onOpenChange(next)
    if (!next) setFiles([])
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Upload documents</DialogTitle>
          <DialogDescription>Files are stored against a client and can be analysed by AI for key fields and PAN/GSTIN cross-checks.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="upload-client">Client</Label>
              <Select defaultValue="1">
                <SelectTrigger id="upload-client" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {clients
                    .filter((c) => c.status !== "INACTIVE")
                    .map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="upload-category">Category</Label>
              <Select defaultValue="BANK_STATEMENT">
                <SelectTrigger id="upload-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <FileDropzone files={files} onFilesChange={setFiles} />
          <div className="flex items-center justify-between gap-3 rounded-lg border border-ai/20 bg-ai-soft/50 px-3 py-2.5">
            <span className="flex items-center gap-2 text-[13px]">
              <Sparkles className="size-4 text-ai" />
              <span>
                <span className="font-medium">Analyse with AI</span>
                <span className="block text-xs text-muted-foreground">Extract fields and check PAN/GSTIN against the client record</span>
              </span>
            </span>
            <Switch checked={analyze} onCheckedChange={setAnalyze} aria-label="Analyse with AI" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button
            disabled={files.length === 0}
            onClick={() => {
              previewAction(`Upload ${files.length} file${files.length > 1 ? "s" : ""}${analyze ? " with AI analysis" : ""}`, "Phase 6 (document storage & AI)")
              close(false)
            }}
          >
            Upload {files.length > 0 && `(${files.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
