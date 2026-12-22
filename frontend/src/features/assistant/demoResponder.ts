// Phase 1A rule-based responder. It answers a handful of intents from the demo data so
// the assistant UX can be reviewed. Phase 8 replaces this with POST /api/assistant/chat
// (Gemini + read-only tools); the MockAssistantResponder there follows the same idea.

import { clients } from "@/demo/clients"
import { workload } from "@/demo/dashboard"
import { documents } from "@/demo/documents"
import { invoicesForClient, balanceDue } from "@/demo/invoices"
import { overdueTasks, receivablesByClient, tasksDueWithin, totalOutstanding } from "@/demo/selectors"
import { serviceByCode } from "@/demo/services"
import { isOpen, tasksForClient } from "@/demo/tasks"
import { memberById } from "@/demo/team"
import { formatDate, formatINR, formatINRCompact } from "@/lib/format"

export interface AssistantReference {
  label: string
  to: string
}

export interface AssistantReply {
  text: string
  references: AssistantReference[]
}

export const suggestedPrompts = [
  "Which compliances are overdue?",
  "What's due this week?",
  "Who owes us the most?",
  "Summarise Deccan Agro Foods",
  "Which documents need verification?",
  "How is the team's workload?",
]

export function respond(message: string): AssistantReply {
  const q = message.toLowerCase()
  const client = clients.find((c) => q.includes(c.name.toLowerCase().split(/\s+/)[0]) && c.name.toLowerCase().split(/\s+/)[0].length > 3)

  if (client && /(owe|outstanding|due|pending|balance)/.test(q) && /(owe|outstanding|balance|pay)/.test(q)) {
    const invs = invoicesForClient(client.id).filter((i) => i.status !== "DRAFT" && balanceDue(i) > 0)
    const total = invs.reduce((s, i) => s + balanceDue(i), 0)
    return {
      text: total
        ? `**${client.name}** has **${formatINR(total)}** outstanding across ${invs.length} invoice${invs.length > 1 ? "s" : ""}:\n${invs.map((i) => `• ${i.number} — ${formatINR(balanceDue(i))} (due ${formatDate(i.dueDate)})`).join("\n")}`
        : `**${client.name}** has no outstanding invoices. 🎉`,
      references: [{ label: client.name, to: `/clients/${client.id}?tab=invoices` }],
    }
  }

  if (client) {
    const open = tasksForClient(client.id)
      .filter(isOpen)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    const next = open[0]
    const outstanding = invoicesForClient(client.id).reduce((s, i) => s + (i.status === "DRAFT" ? 0 : balanceDue(i)), 0)
    return {
      text: `**${client.name}** (${client.code}) · RM ${memberById(client.relationshipManagerId).name}\n• Services: ${client.services.map((s) => serviceByCode(s).name).join(", ")}\n• Open tasks: **${open.length}**${next ? ` — next: ${next.title} on ${formatDate(next.dueDate)}` : ""}\n• Outstanding fees: **${formatINR(outstanding)}**`,
      references: [{ label: client.name, to: `/clients/${client.id}` }],
    }
  }

  if (/overdue|late|missed/.test(q)) {
    const list = overdueTasks()
    return {
      text: list.length
        ? `There ${list.length === 1 ? "is" : "are"} **${list.length} overdue** item${list.length > 1 ? "s" : ""}:\n${list.map((t) => `• ${t.title} — ${clientName(t.clientId)} (due ${formatDate(t.dueDate)}, ${memberById(t.assigneeId).name.replace(/^CA /, "")})`).join("\n")}`
        : "Nothing is overdue right now. 👏",
      references: list.slice(0, 4).map((t) => ({ label: clientName(t.clientId), to: `/clients/${t.clientId}?tab=tasks` })),
    }
  }

  if (/due|deadline|this week|upcoming/.test(q)) {
    const list = tasksDueWithin(7).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    return {
      text: list.length
        ? `**${list.length} deadlines** in the next 7 days:\n${list.map((t) => `• ${formatDate(t.dueDate)} — ${t.title}, ${clientName(t.clientId)}`).join("\n")}`
        : "No deadlines in the next 7 days.",
      references: [{ label: "Open calendar", to: "/calendar" }],
    }
  }

  if (/owe|outstanding|receivable|unpaid|collect/.test(q)) {
    const rows = receivablesByClient().slice(0, 5)
    return {
      text: `Total outstanding is **${formatINRCompact(totalOutstanding())}**. Top balances:\n${rows.map((r) => `• ${r.clientName} — ${formatINR(r.outstanding)}${r.overdue ? ` (${formatINRCompact(r.overdue)} overdue)` : ""}`).join("\n")}`,
      references: rows.slice(0, 3).map((r) => ({ label: r.clientName, to: `/clients/${r.clientId}?tab=invoices` })),
    }
  }

  if (/document|verif|kyc/.test(q)) {
    const pending = documents.filter((d) => d.verificationStatus === "PENDING")
    return {
      text: `**${pending.length} documents** are waiting for verification:\n${pending.map((d) => `• ${d.title} — ${clientName(d.clientId)}${d.ai?.flags.some((f) => f.type !== "INFO") ? " ⚠️ AI flagged a mismatch" : ""}`).join("\n")}`,
      references: [{ label: "Documents", to: "/documents" }, { label: "Doc Intelligence", to: "/document-intelligence" }],
    }
  }

  if (/workload|team|staff|capacity/.test(q)) {
    return {
      text: `Open tasks by team member:\n${workload.map((w) => `• ${w.name} — ${w.open} open${w.overdue ? `, ${w.overdue} overdue` : ""}`).join("\n")}\n\nAnanya carries the heaviest GST queue; consider moving 2–3 GSTR-1 filings to Rohan.`,
      references: [{ label: "Tasks board", to: "/tasks?view=board" }],
    }
  }

  return {
    text: "In demo mode I can answer questions about **overdue items**, **deadlines this week**, **outstanding fees**, **documents pending verification**, **team workload**, or summarise a **client by name** (e.g. “Summarise Sharma Traders”).",
    references: [],
  }
}

function clientName(id: number): string {
  return clients.find((c) => c.id === id)?.name ?? "—"
}
