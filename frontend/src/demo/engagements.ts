import type { EngagementStatus } from "@/types/enums"
import { clients } from "./clients"
import { serviceByCode } from "./services"

export interface DemoEngagement {
  id: number
  clientId: number
  serviceCode: string
  title: string
  financialYear: string
  status: EngagementStatus
  feeAmount: number
  managerId: number
  progress: { completed: number; total: number }
  startDate: string
}

/** Deterministic pseudo-random number in [0, 1) so the demo looks identical on every load. */
function seeded(n: number): number {
  const x = Math.sin(n * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

let nextId = 1

// Engagements are derived from each client's subscribed services (client × service × FY),
// the same relationship the engagements table will hold (PROJECT_STRUCTURE.md §8.3).
export const engagements: DemoEngagement[] = clients.flatMap((client) =>
  client.services.map((code, i) => {
    const service = serviceByCode(code)
    const id = nextId++
    let status: EngagementStatus = "ACTIVE"
    if (client.status === "ONBOARDING") status = "PROPOSED"
    else if (client.status === "INACTIVE") status = "COMPLETED"
    else if (id % 17 === 0) status = "ON_HOLD"

    const total = service.billingFrequency === "MONTHLY" ? 24 : service.billingFrequency === "QUARTERLY" ? 8 : 3
    const ratio = status === "COMPLETED" ? 1 : status === "PROPOSED" ? 0 : 0.35 + seeded(id) * 0.5
    const feeScale = client.entityType === "PUBLIC_LIMITED" ? 2.4 : client.entityType === "PRIVATE_LIMITED" ? 1.4 : 1
    return {
      id,
      clientId: client.id,
      serviceCode: code,
      title: `${service.name} · FY 2026-27`,
      financialYear: "2026-27",
      status,
      feeAmount: Math.round((service.defaultFee * feeScale) / 500) * 500,
      managerId: i % 2 === 0 ? client.relationshipManagerId : client.relationshipManagerId === 2 ? 3 : 2,
      progress: { completed: Math.round(total * ratio), total },
      startDate: client.onboardedOn > "2026-04-01" ? client.onboardedOn : "2026-04-01",
    }
  }),
)

export function engagementsForClient(clientId: number): DemoEngagement[] {
  return engagements.filter((e) => e.clientId === clientId)
}
