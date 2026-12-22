import { ArrowUp, Bot, RotateCcw, Sparkles } from "lucide-react"
import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { Link } from "react-router"
import { AiBadge } from "@/components/common/AiBadge"
import { PhaseNotice } from "@/components/common/PhaseNotice"
import { UserAvatar } from "@/components/common/UserAvatar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { currentUser } from "@/demo/team"
import { cn } from "@/lib/utils"
import { respond, suggestedPrompts, type AssistantReference } from "../demoResponder"

interface Message {
  id: number
  role: "user" | "assistant"
  text: string
  references?: AssistantReference[]
}

const STORAGE_KEY = "cawise.assistant.thread"

function loadThread(): Message[] {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]") as Message[]
  } catch {
    return []
  }
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>(loadThread)
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    endRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" })
  }, [messages, pending])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function send(text: string) {
    const content = text.trim()
    if (!content || pending) return
    const userMsg: Message = { id: Date.now(), role: "user", text: content }
    setMessages((m) => [...m, userMsg])
    setInput("")
    setPending(true)
    timer.current = window.setTimeout(() => {
      const reply = respond(content)
      setMessages((m) => [...m, { id: Date.now() + 1, role: "assistant", text: reply.text, references: reply.references }])
      setPending(false)
    }, 650)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    send(input)
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  return (
    <>
      <PageHeader
        title="AI practice assistant"
        description="Ask about deadlines, clients, receivables and workload. Answers come from your firm's data — read-only."
        badge={<AiBadge label="Demo mode" />}
        actions={
          messages.length > 0 && (
            <Button variant="outline" size="lg" onClick={() => setMessages([])}>
              <RotateCcw /> New conversation
            </Button>
          )
        }
      />

      <div className="mx-auto flex max-w-4xl flex-col rounded-2xl border bg-card shadow-xs">
        <div className="flex min-h-[460px] flex-1 flex-col gap-5 p-4 sm:p-6" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-ai/25">
                <Sparkles className="size-6" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">How can I help today?</h2>
              <p className="mt-1 max-w-md text-[13px] text-muted-foreground">
                I can look up compliance status, deadlines, client summaries and outstanding fees across the practice.
              </p>
              <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {suggestedPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => send(p)}
                    className="rounded-xl border bg-card px-4 py-3 text-left text-[13px] font-medium transition-colors hover:border-ai/40 hover:bg-ai-soft/50"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => <ChatMessage key={m.id} message={m} />)
          )}
          {pending && (
            <div className="flex items-center gap-3">
              <AssistantAvatar />
              <span className="flex gap-1 rounded-2xl rounded-tl-sm bg-muted px-4 py-3" aria-label="Assistant is typing">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 animate-bounce rounded-full bg-ai/60" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t p-3 sm:p-4">
          {messages.length > 0 && (
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {suggestedPrompts.slice(0, 4).map((p) => (
                <button key={p} type="button" onClick={() => send(p)} disabled={pending} className="shrink-0 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-ai/40 hover:text-ai disabled:opacity-50">
                  {p}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={onSubmit} className="flex items-end gap-2 rounded-xl border bg-background p-2 focus-within:border-ai/50 focus-within:ring-3 focus-within:ring-ai/15">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              maxLength={2000}
              placeholder="Ask about clients, deadlines or receivables…"
              aria-label="Message"
              className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" size="icon-lg" disabled={!input.trim() || pending} className="bg-ai hover:bg-ai/90" aria-label="Send">
              <ArrowUp />
            </Button>
          </form>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">AI answers may be incomplete. Verify figures before acting. Not tax advice.</p>
        </div>
      </div>

      <PhaseNotice phase="Phase 8" tone="ai" className="mx-auto mt-4 max-w-4xl">
        Responses here come from a rule-based demo responder over sample data. The live assistant uses Gemini with read-only tools over your firm's records.
      </PhaseNotice>
    </>
  )
}

function AssistantAvatar() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
      <Bot className="size-4" />
    </span>
  )
}

function ChatMessage({ message: m }: { message: Message }) {
  if (m.role === "user") {
    return (
      <div className="flex items-start justify-end gap-3">
        <p className="max-w-[80%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm whitespace-pre-wrap text-primary-foreground">{m.text}</p>
        <UserAvatar name={currentUser.name} />
      </div>
    )
  }
  return (
    <div className="flex items-start gap-3">
      <AssistantAvatar />
      <div className="max-w-[85%] space-y-2">
        <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed">
          <FormattedText text={m.text} />
        </div>
        {!!m.references?.length && (
          <div className="flex flex-wrap gap-1.5">
            {m.references.map((r) => (
              <Link key={r.to + r.label} to={r.to} className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium text-ai transition-colors hover:border-ai/40 hover:bg-ai-soft">
                {r.label} →
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** Safe minimal formatting (bold + bullets) without dangerouslySetInnerHTML. */
function FormattedText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => {
        const bullet = line.startsWith("• ")
        const content = renderBold(bullet ? line.slice(2) : line)
        if (!line.trim()) return <div key={i} className="h-2" />
        return bullet ? (
          <div key={i} className="flex gap-2 pl-1">
            <span className="text-ai">•</span>
            <span>{content}</span>
          </div>
        ) : (
          <p key={i} className={cn(i > 0 && "mt-1")}>
            {content}
          </p>
        )
      })}
    </>
  )
}

function renderBold(line: string): ReactNode {
  return line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}
