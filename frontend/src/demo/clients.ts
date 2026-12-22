import type { ClientStatus, EntityType } from "@/types/enums"

export interface DemoClient {
  id: number
  code: string
  name: string
  entityType: EntityType
  pan: string
  gstin: string | null
  city: string
  state: string
  stateCode: string
  contactPerson: string
  email: string
  phone: string
  relationshipManagerId: number
  services: string[]
  status: ClientStatus
  onboardedOn: string
  outstanding: number
}

type Row = [
  name: string,
  entityType: EntityType,
  pan: string,
  gstinSuffix: string | null,
  city: string,
  state: string,
  stateCode: string,
  contact: string,
  rm: number,
  services: string[],
  status: ClientStatus,
  onboardedOn: string,
  outstanding: number,
]

const rows: Row[] = [
  ["Sharma Traders", "PROPRIETORSHIP", "BQKPS4821L", "1ZK", "Pune", "Maharashtra", "27", "Anil Sharma", 3, ["GST_RETURNS", "ITR_FILING", "BOOKKEEPING"], "ACTIVE", "2021-04-12", 54280],
  ["Deccan Agro Foods Pvt Ltd", "PRIVATE_LIMITED", "AAFCD7732M", "1Z3", "Pune", "Maharashtra", "27", "Meera Patwardhan", 2, ["GST_RETURNS", "STAT_AUDIT", "ROC_ANNUAL", "TDS_RETURNS"], "ACTIVE", "2019-07-01", 177000],
  ["Kulkarni & Sons", "PARTNERSHIP", "AAKFK2210P", "1ZB", "Nashik", "Maharashtra", "27", "Sunil Kulkarni", 3, ["GST_RETURNS", "TAX_AUDIT", "ITR_FILING"], "ACTIVE", "2020-10-05", 0],
  ["Nexora Software Solutions LLP", "LLP", "AAVFN6612C", "1ZH", "Bengaluru", "Karnataka", "29", "Karthik Reddy", 2, ["GST_RETURNS", "TDS_RETURNS", "STAT_AUDIT"], "ACTIVE", "2022-02-18", 88500],
  ["Dr. Kavita Deshpande", "INDIVIDUAL", "AJTPD5521Q", null, "Pune", "Maharashtra", "27", "Dr. Kavita Deshpande", 3, ["ITR_FILING"], "ACTIVE", "2018-06-20", 8850],
  ["Shree Ganesh Textiles", "PROPRIETORSHIP", "CXZPG9932B", "1Z7", "Surat", "Gujarat", "24", "Ramesh Gandhi", 3, ["GST_RETURNS", "ITR_FILING"], "ACTIVE", "2023-01-09", 15930],
  ["Malabar Spices Exports Pvt Ltd", "PRIVATE_LIMITED", "AAGCM8810F", "1ZR", "Kochi", "Kerala", "32", "Thomas Varghese", 2, ["GST_RETURNS", "STAT_AUDIT", "ROC_ANNUAL", "TDS_RETURNS"], "ACTIVE", "2020-05-14", 212400],
  ["Patil Construction Co.", "PARTNERSHIP", "AARFP4418N", "1ZD", "Kolhapur", "Maharashtra", "27", "Vijay Patil", 3, ["GST_RETURNS", "TDS_RETURNS", "TAX_AUDIT"], "ACTIVE", "2021-09-30", 63720],
  ["Iyengar Family HUF", "HUF", "AAEHI3329G", null, "Chennai", "Tamil Nadu", "33", "S. Iyengar", 3, ["ITR_FILING"], "ACTIVE", "2017-08-11", 0],
  ["Zenith Healthcare Pvt Ltd", "PRIVATE_LIMITED", "AABCZ5567H", "1ZM", "Mumbai", "Maharashtra", "27", "Farah Khan", 2, ["GST_RETURNS", "STAT_AUDIT", "ROC_ANNUAL", "BOOKKEEPING"], "ACTIVE", "2022-11-01", 141600],
  ["Aarav Mehta", "INDIVIDUAL", "BDMPM7712R", null, "Pune", "Maharashtra", "27", "Aarav Mehta", 3, ["ITR_FILING"], "ONBOARDING", "2026-11-18", 0],
  ["GreenLeaf Organics LLP", "LLP", "AAPFG1290K", "1ZT", "Indore", "Madhya Pradesh", "23", "Neha Jain", 3, ["GST_RETURNS", "BOOKKEEPING"], "ONBOARDING", "2026-11-10", 0],
  ["Bharat Auto Components Ltd", "PUBLIC_LIMITED", "AACCB2251E", "1ZP", "Chakan", "Maharashtra", "27", "Ashok Bhosale", 2, ["STAT_AUDIT", "ROC_ANNUAL", "TDS_RETURNS", "GST_RETURNS"], "ACTIVE", "2016-04-01", 354000],
  ["Sai Krupa Medical Stores", "PROPRIETORSHIP", "DFGPS3378A", "1ZE", "Satara", "Maharashtra", "27", "Prakash Shinde", 3, ["GST_RETURNS", "ITR_FILING"], "ACTIVE", "2022-07-15", 10620],
  ["Rao Charitable Trust", "TRUST", "AABTR6625D", null, "Hyderabad", "Telangana", "36", "Lakshmi Rao", 2, ["STAT_AUDIT", "ITR_FILING"], "ACTIVE", "2019-03-22", 35400],
  ["Vertex Logistics Pvt Ltd", "PRIVATE_LIMITED", "AAHCV9043J", "1ZN", "Navi Mumbai", "Maharashtra", "27", "Imran Shaikh", 2, ["GST_RETURNS", "TDS_RETURNS", "ROC_ANNUAL"], "INACTIVE", "2020-01-17", 0],
  ["Joshi Dental Clinic", "PROPRIETORSHIP", "AMNPJ5590S", "1ZF", "Pune", "Maharashtra", "27", "Dr. Amit Joshi", 3, ["ITR_FILING", "BOOKKEEPING"], "ACTIVE", "2023-05-02", 14160],
  ["Annapurna Caterers", "PARTNERSHIP", "AAOFA7781L", "1ZW", "Pune", "Maharashtra", "27", "Sujata Pawar", 3, ["GST_RETURNS", "ITR_FILING"], "ACTIVE", "2024-02-10", 5310],
  ["Pixelcraft Studios LLP", "LLP", "AAWFP2214G", "1ZA", "Delhi", "Delhi", "07", "Rhea Kapoor", 2, ["GST_RETURNS", "TDS_RETURNS"], "ACTIVE", "2024-08-19", 26550],
  ["Sunrise Solar Energy Pvt Ltd", "PRIVATE_LIMITED", "AAKCS4456P", "1ZC", "Jaipur", "Rajasthan", "08", "Manish Agarwal", 2, ["GST_RETURNS", "STAT_AUDIT", "ROC_ANNUAL"], "ONBOARDING", "2026-10-28", 0],
  ["Neha Gupta", "INDIVIDUAL", "CKLPG4410H", null, "Mumbai", "Maharashtra", "27", "Neha Gupta", 3, ["ITR_FILING"], "INACTIVE", "2020-06-30", 0],
  ["Konkan Fisheries Co-op", "TRUST", "AAATK8820B", "1ZS", "Ratnagiri", "Maharashtra", "27", "Ganesh Sawant", 2, ["STAT_AUDIT", "GST_RETURNS"], "ACTIVE", "2018-12-05", 47200],
  ["Urban Brew Cafe", "PROPRIETORSHIP", "EJRPB6630M", "1ZG", "Pune", "Maharashtra", "27", "Kunal Bhatia", 3, ["GST_RETURNS", "BOOKKEEPING"], "ACTIVE", "2025-01-14", 17700],
  ["Orion Fintech Advisors LLP", "LLP", "AAZFO3392Q", "1ZV", "Bengaluru", "Karnataka", "29", "Siddharth Menon", 2, ["GST_RETURNS", "TDS_RETURNS", "ITR_FILING"], "ACTIVE", "2025-06-03", 31860],
]

export const clients: DemoClient[] = rows.map((r, index) => {
  const [name, entityType, pan, gstinSuffix, city, state, stateCode, contact, rm, services, status, onboardedOn, outstanding] = r
  const slug = name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 12)
  return {
    id: index + 1,
    code: `CL-${String(index + 1).padStart(4, "0")}`,
    name,
    entityType,
    pan,
    gstin: gstinSuffix ? `${stateCode}${pan}${gstinSuffix}` : null,
    city,
    state,
    stateCode,
    contactPerson: contact,
    email: `accounts@${slug}.in`,
    phone: `98${String(20000000 + index * 731_119).slice(0, 8)}`,
    relationshipManagerId: rm,
    services,
    status,
    onboardedOn,
    outstanding,
  }
})

export function clientById(id: number): DemoClient | undefined {
  return clients.find((c) => c.id === id)
}

export const entityTypeLabels: Record<EntityType, string> = {
  INDIVIDUAL: "Individual",
  HUF: "HUF",
  PROPRIETORSHIP: "Proprietorship",
  PARTNERSHIP: "Partnership",
  LLP: "LLP",
  PRIVATE_LIMITED: "Private Ltd",
  PUBLIC_LIMITED: "Public Ltd",
  TRUST: "Trust / Society",
}

export interface ClientFilters {
  query: string
  status: ClientStatus | "ALL"
  entityType: EntityType | "ALL"
  relationshipManagerId: number | "ALL"
}

/** Pure filter used by the client list (and unit-tested). */
export function filterClients(list: DemoClient[], filters: ClientFilters): DemoClient[] {
  const q = filters.query.trim().toLowerCase()
  return list.filter((c) => {
    if (filters.status !== "ALL" && c.status !== filters.status) return false
    if (filters.entityType !== "ALL" && c.entityType !== filters.entityType) return false
    if (filters.relationshipManagerId !== "ALL" && c.relationshipManagerId !== filters.relationshipManagerId) return false
    if (!q) return true
    return [c.name, c.code, c.pan, c.gstin ?? "", c.city, c.contactPerson].some((field) => field.toLowerCase().includes(q))
  })
}
