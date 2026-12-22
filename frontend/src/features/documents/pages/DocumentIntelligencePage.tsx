import { AlertTriangle, CheckCircle2, FileSearch, FileText, Info, Loader2, RefreshCw, ShieldCheck, Sparkles, UploadCloud, UserCheck } from "lucide-react"
import { Link, useSearchParams } from "react-router"
import { AiBadge } from "@/components/common/AiBadge"
import { DemoDataBadge } from "@/components/common/DemoDataBadge"
import { EmptyState } from "@/components/common/EmptyState"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { StatusBadge } from "@/components/common/StatusBadge"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { clientById } from "@/demo/clients"
import { categoryLabels, documents, type DemoDocument } from "@/demo/documents"
import { formatDate, maskIdentifier } from "@/lib/format"
import { previewAction } from "@/lib/preview"
import { cn } from "@/lib/utils"

const pipeline = [
  { icon: UploadCloud, title: "Upload", text: "Stored against the client" },
  { icon: Sparkles, title: "Extract", text: "Gemini reads key fields" },
  { icon: FileSearch, title: "Cross-check", text: "PAN / GSTIN vs client record" },
  { icon: UserCheck, title: "Human verify", text: "AI never auto-approves" },
]

export default function DocumentIntelligencePage() {
  const [params, setParams] = useSearchParams()
  const candidates = documents.filter((d) => d.aiStatus === "COMPLETED" || d.aiStatus === "PROCESSING" || d.aiStatus === "QUEUED")
  const selectedId = Number(params.get("doc")) || candidates[0]?.id
  const doc = candidates.find((d) => d.id === selectedId) ?? candidates[0]

  return (
    <>
      <PageHeader
        title="AI document intelligence"
        description="Extracts key fields from PAN cards, GST certificates, bank statements, Form 16 and more — and flags mismatches before your team relies on them."
        badge={
          <span className="flex items-center gap-2">
            <AiBadge label="Powered by Gemini" />
            <DemoDataBadge />
          </span>
        }
        actions={
          <Button asChild size="lg" variant="outline">
            <Link to="/documents">
              <FileText /> All documents
            </Link>
          </Button>
        }
      />

      <PhaseNotice phase="Phase 6" tone="ai" className="mb-5">
        Live Gemini extraction runs on the backend. The results below are realistic sample outputs so you can review the experience.
      </PhaseNotice>

      <ol className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {pipeline.map((step, i) => (
          <li key={step.title} className="flex items-center gap-3 rounded-xl border bg-card p-3.5 shadow-xs">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ai-soft text-ai">
              <step.icon className="size-[18px]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold text-muted-foreground">STEP {i + 1}</span>
              <span className="block text-[13px] font-semibold">{step.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="grid gap-4 xl:grid-cols-[300px_1fr]">
        <section className="rounded-xl border bg-card shadow-xs" aria-label="Analysed documents">
          <header className="border-b px-4 py-3">
            <h2 className="text-[13px] font-semibold">Recent analyses</h2>
          </header>
          <ul className="max-h-[640px] space-y-1 overflow-y-auto p-2">
            {candidates.map((d) => {
              const flagged = d.ai?.flags.some((f) => f.type !== "INFO")
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => setParams({ doc: String(d.id) }, { replace: true })}
                    aria-current={d.id === doc?.id}
                    className={cn(
                      "w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted/70",
                      d.id === doc?.id && "bg-ai-soft ring-1 ring-ai/25 hover:bg-ai-soft",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-semibold">{d.title}</span>
                      {d.aiStatus !== "COMPLETED" ? (
                        <Loader2 className="size-3.5 shrink-0 animate-spin text-info" aria-label="Processing" />
                      ) : flagged ? (
                        <AlertTriangle className="size-3.5 shrink-0 text-danger" aria-label="Needs attention" />
                      ) : (
                        <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-label="Extracted" />
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {clientById(d.clientId)?.name} · {categoryLabels[d.category]}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        {doc ? <AnalysisPanel doc={doc} /> : <EmptyState title="No analysed documents yet" />}
      </div>
    </>
  )
}

function AnalysisPanel({ doc }: { doc: DemoDocument }) {
  const client = clientById(doc.clientId)
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* Stylised preview */}
      <section className="rounded-xl border bg-card p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <p className="truncate text-[13px] font-semibold">{doc.fileName}</p>
          <StatusBadge status={doc.verificationStatus} />
        </div>
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg border bg-gradient-to-b from-slate-50 to-white p-6 shadow-inner">
          <div className="mb-5 flex items-center justify-between">
            <div className="h-3 w-24 rounded bg-slate-300" />
            <div className="size-8 rounded-full bg-slate-200" />
          </div>
          <p className="mb-4 text-center text-xs font-bold tracking-[0.2em] text-slate-500 uppercase">{categoryLabels[doc.category]}</p>
          <div className="space-y-3">
            {(doc.ai?.fields ?? Array.from({ length: 5 }, (_, i) => ({ label: String(i), value: "" }))).map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-2 w-16 rounded bg-slate-200" />
                <div
                  className={cn("h-2.5 rounded", doc.ai ? "bg-ai/25 ring-1 ring-ai/40" : "bg-slate-200")}
                  style={{ width: `${40 + ((i * 17) % 45)}%` }}
                  title={f.value}
                />
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-1.5 rounded bg-slate-100" style={{ width: `${95 - i * 9}%` }} />
            ))}
          </div>
          {doc.ai && (
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-ai px-2 py-1 text-[10px] font-semibold text-white shadow">
              <Sparkles className="size-3" /> {doc.ai.fields.length} fields found
            </span>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Uploaded {formatDate(doc.uploadedAt)} for{" "}
          <Link to={`/clients/${doc.clientId}?tab=documents`} className="font-medium text-primary hover:underline">
            {client?.name}
          </Link>
        </p>
      </section>

      {/* Extraction results */}
      <section className="flex flex-col rounded-xl border border-ai/20 bg-card shadow-xs">
        <header className="flex items-start justify-between gap-3 border-b px-5 py-4">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-ai uppercase">
              <Sparkles className="size-3.5" /> Extraction result
            </p>
            <h2 className="mt-1 text-base font-semibold">{doc.ai?.detectedType ?? "Analysis in progress"}</h2>
          </div>
          <StatusBadge status={doc.aiStatus} tone={doc.aiStatus === "COMPLETED" ? "ai" : undefined} />
        </header>

        {doc.ai ? (
          <div className="flex-1 space-y-5 p-5">
            <p className="rounded-lg bg-ai-soft/60 p-3 text-[13px] leading-relaxed text-foreground/85">{doc.ai.summary}</p>

            {doc.ai.flags.map((flag) => (
              <div
                key={flag.message}
                role={flag.type === "INFO" ? undefined : "alert"}
                className={cn(
                  "flex gap-3 rounded-lg border p-3 text-[13px]",
                  flag.type === "INFO" ? "border-info/20 bg-info-soft text-foreground/85" : "border-danger/25 bg-danger-soft text-foreground",
                )}
              >
                {flag.type === "INFO" ? <Info className="mt-0.5 size-4 shrink-0 text-info" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />}
                <div>
                  {flag.type !== "INFO" && <p className="font-semibold text-danger">{flag.type.replace("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</p>}
                  <p>{flag.message}</p>
                </div>
              </div>
            ))}

            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">Extracted fields</p>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-[13px]">
                  <tbody>
                    {doc.ai.fields.map((f) => (
                      <tr key={f.label} className="border-b last:border-0">
                        <td className="w-2/5 bg-muted/40 px-3 py-2.5 text-muted-foreground">{f.label}</td>
                        <td className="px-3 py-2.5 font-medium">
                          {/PAN|GSTIN/.test(f.label) ? <span className="font-mono">{maskIdentifier(f.value)}</span> : f.value}
                        </td>
                        <td className="w-28 px-3 py-2.5">
                          <Confidence value={f.confidence} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
            <Loader2 className="size-8 animate-spin text-ai" />
            <p className="text-sm font-medium">Reading document…</p>
            <p className="max-w-xs text-xs text-muted-foreground">Extraction usually takes 5–30 seconds. The page refreshes automatically when results are ready.</p>
          </div>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3">
          <p className="text-[11px] text-muted-foreground">AI output can be wrong — verify before relying on it.</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => previewAction("Re-run AI analysis", "Phase 6 (Gemini integration)")}>
              <RefreshCw /> Re-run
            </Button>
            {doc.verificationStatus === "PENDING" && (
              <Button size="sm" onClick={() => previewAction("Verify document", "Phase 6")}>
                <ShieldCheck /> Verify
              </Button>
            )}
          </div>
        </footer>
      </section>
    </div>
  )
}

function Confidence({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  const tone = pct >= 95 ? "bg-success" : pct >= 90 ? "bg-ai" : "bg-warning"
  return (
    <span className="flex items-center gap-2" title={`${pct}% confidence`}>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <span className={cn("block h-full rounded-full", tone)} style={{ width: `${pct}%` }} />
      </span>
      <span className="w-8 text-right text-[11px] text-muted-foreground tabular">{pct}%</span>
    </span>
  )
}
