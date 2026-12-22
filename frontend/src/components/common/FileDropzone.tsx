import { FileText, UploadCloud, X } from "lucide-react"
import { useId, useRef, useState, type DragEvent } from "react"
import { formatFileSize } from "@/lib/format"
import { cn } from "@/lib/utils"

const DEFAULT_ACCEPT = ["application/pdf", "image/png", "image/jpeg", "image/webp"]

interface FileDropzoneProps {
  files: File[]
  onFilesChange: (files: File[]) => void
  accept?: string[]
  maxSizeMb?: number
}

/** Drag-and-drop picker with client-side type/size pre-validation (server re-validates in Phase 6). */
export function FileDropzone({ files, onFilesChange, accept = DEFAULT_ACCEPT, maxSizeMb = 10 }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function addFiles(list: FileList | null) {
    if (!list) return
    const accepted: File[] = []
    const rejected: string[] = []
    for (const file of Array.from(list)) {
      if (!accept.includes(file.type)) rejected.push(`${file.name} (unsupported type)`)
      else if (file.size > maxSizeMb * 1024 * 1024) rejected.push(`${file.name} (over ${maxSizeMb} MB)`)
      else accepted.push(file)
    }
    setError(rejected.length ? `Skipped: ${rejected.join(", ")}` : null)
    onFilesChange([...files, ...accepted])
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragging ? "border-primary bg-primary-soft" : "border-input bg-muted/30 hover:border-primary/40 hover:bg-primary-soft/40",
        )}
      >
        <span className="flex size-11 items-center justify-center rounded-full bg-card text-primary shadow-xs ring-1 ring-border">
          <UploadCloud className="size-5" />
        </span>
        <span className="text-sm font-medium">
          <span className="text-primary">Click to browse</span> or drag files here
        </span>
        <span className="text-xs text-muted-foreground">PDF, PNG, JPG or WEBP · up to {maxSizeMb} MB each</span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept={accept.join(",")}
          className="sr-only"
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ""
          }}
        />
      </label>
      {error && <p className="text-xs text-danger">{error}</p>}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2">
              <FileText className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{file.name}</span>
                <span className="text-[11px] text-muted-foreground">{formatFileSize(file.size)}</span>
              </span>
              <button
                type="button"
                onClick={() => onFilesChange(files.filter((_, i) => i !== index))}
                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={`Remove ${file.name}`}
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
