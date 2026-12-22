import { describe, expect, it } from "vitest"
import { statusLabel, statusTone } from "@/components/common/status"
import { buildCalendarEvents } from "@/features/calendar/events"
import { respond } from "@/features/assistant/demoResponder"
import { clients, filterClients } from "./clients"
import { invoices } from "./invoices"
import { tasks, isOverdue } from "./tasks"
import { GSTIN_REGEX, PAN_REGEX } from "@/lib/validators"

const base = { query: "", status: "ALL", entityType: "ALL", relationshipManagerId: "ALL" } as const

describe("filterClients", () => {
  it("returns everything with no filters", () => {
    expect(filterClients(clients, base)).toHaveLength(clients.length)
  })
  it("searches by name, PAN and city (case-insensitive)", () => {
    expect(filterClients(clients, { ...base, query: "sharma" }).map((c) => c.name)).toEqual(["Sharma Traders"])
    expect(filterClients(clients, { ...base, query: "aafcd7732m" }).map((c) => c.name)).toEqual(["Deccan Agro Foods Pvt Ltd"])
    expect(filterClients(clients, { ...base, query: "bengaluru" })).toHaveLength(2)
  })
  it("combines status and entity type filters", () => {
    const result = filterClients(clients, { ...base, status: "ACTIVE", entityType: "LLP" })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((c) => c.status === "ACTIVE" && c.entityType === "LLP")).toBe(true)
  })
})

describe("demo data integrity", () => {
  it("uses valid PAN/GSTIN formats and GSTIN embeds PAN", () => {
    for (const c of clients) {
      expect(PAN_REGEX.test(c.pan), c.pan).toBe(true)
      if (c.gstin) {
        expect(GSTIN_REGEX.test(c.gstin), c.gstin).toBe(true)
        expect(c.gstin.slice(2, 12)).toBe(c.pan)
      }
    }
  })
  it("computes GST as CGST+SGST for intra-state and IGST for inter-state clients", () => {
    const intra = invoices.find((i) => i.clientId === 1)!
    const inter = invoices.find((i) => i.clientId === 4)!
    expect(intra.cgst + intra.sgst).toBeCloseTo(intra.subtotal * 0.18)
    expect(intra.igst).toBe(0)
    expect(inter.igst).toBeCloseTo(inter.subtotal * 0.18)
    expect(inter.cgst).toBe(0)
  })
  it("derives overdue from due date and status", () => {
    const now = new Date(2026, 10, 26)
    expect(isOverdue({ dueDate: "2026-11-20", status: "WAITING_ON_CLIENT" }, now)).toBe(true)
    expect(isOverdue({ dueDate: "2026-11-20", status: "COMPLETED" }, now)).toBe(false)
    expect(isOverdue({ dueDate: "2026-11-27", status: "TODO" }, now)).toBe(false)
  })
})

describe("calendar projection", () => {
  it("creates exactly one event per task and none of its own records", () => {
    const events = buildCalendarEvents()
    expect(events.filter((e) => e.sourceType === "TASK")).toHaveLength(tasks.length)
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length)
  })
})

describe("status mapping", () => {
  it("maps statuses to the shared tones", () => {
    expect(statusTone("COMPLETED")).toBe("success")
    expect(statusTone("OVERDUE")).toBe("danger")
    expect(statusTone("WAITING_ON_CLIENT")).toBe("warning")
    expect(statusTone("UNKNOWN")).toBe("neutral")
    expect(statusLabel("WAITING_ON_CLIENT")).toBe("Waiting on client")
    expect(statusLabel("PARTIALLY_PAID")).toBe("Partially paid")
  })
})

describe("demo assistant responder", () => {
  it("answers client and receivables questions with references", () => {
    const reply = respond("Summarise Deccan Agro Foods")
    expect(reply.text).toContain("Deccan Agro Foods")
    expect(reply.references[0].to).toBe("/clients/2")
    expect(respond("Who owes us the most?").text).toContain("Total outstanding")
  })
  it("falls back to a help message", () => {
    expect(respond("hello").text).toContain("demo mode")
  })
})
