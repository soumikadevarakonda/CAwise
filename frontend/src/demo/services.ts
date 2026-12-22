import type { Authority, BillingFrequency, ServiceCategory } from "@/types/enums"

export interface ServiceOffering {
  code: string
  name: string
  category: ServiceCategory
  description: string
  defaultFee: number
  billingFrequency: BillingFrequency
  sacCode: string
  gstRate: number
  active: boolean
}

export const services: ServiceOffering[] = [
  { code: "GST_RETURNS", name: "GST Return Filing", category: "GST", description: "Monthly/quarterly GSTR-1 and GSTR-3B preparation, reconciliation with GSTR-2B and filing.", defaultFee: 4500, billingFrequency: "MONTHLY", sacCode: "998231", gstRate: 18, active: true },
  { code: "ITR_FILING", name: "Income Tax Return Filing", category: "INCOME_TAX", description: "Computation of income, tax planning and e-filing of ITR with AIS/26AS reconciliation.", defaultFee: 7500, billingFrequency: "ANNUAL", sacCode: "998232", gstRate: 18, active: true },
  { code: "TDS_RETURNS", name: "TDS Return Filing", category: "TDS", description: "Quarterly 24Q/26Q returns, challan reconciliation and Form 16/16A generation.", defaultFee: 6000, billingFrequency: "QUARTERLY", sacCode: "998231", gstRate: 18, active: true },
  { code: "STAT_AUDIT", name: "Statutory Audit", category: "AUDIT", description: "Audit of financial statements under the Companies Act, 2013 including CARO reporting.", defaultFee: 125000, billingFrequency: "ANNUAL", sacCode: "998221", gstRate: 18, active: true },
  { code: "TAX_AUDIT", name: "Tax Audit (Sec 44AB)", category: "AUDIT", description: "Tax audit and Form 3CA/3CB-3CD reporting for eligible businesses.", defaultFee: 45000, billingFrequency: "ANNUAL", sacCode: "998221", gstRate: 18, active: true },
  { code: "ROC_ANNUAL", name: "ROC Annual Filing", category: "ROC", description: "AOC-4 and MGT-7/7A filings, board report drafting and DIR-3 KYC.", defaultFee: 18000, billingFrequency: "ANNUAL", sacCode: "998222", gstRate: 18, active: true },
  { code: "BOOKKEEPING", name: "Bookkeeping & Accounting", category: "ACCOUNTING", description: "Monthly bookkeeping in Tally/Zoho Books, bank reconciliation and MIS reports.", defaultFee: 12000, billingFrequency: "MONTHLY", sacCode: "998222", gstRate: 18, active: true },
  { code: "ADVISORY", name: "Tax Advisory & Consultation", category: "ADVISORY", description: "Structuring, notices and representation before tax authorities.", defaultFee: 25000, billingFrequency: "ONE_TIME", sacCode: "998231", gstRate: 18, active: false },
]

export interface ComplianceType {
  code: string
  name: string
  serviceCode: string
  authority: Authority
  frequency: "MONTHLY" | "QUARTERLY" | "ANNUAL"
  dueRule: string
}

export const complianceTypes: ComplianceType[] = [
  { code: "GSTR1_M", name: "GSTR-1 (Monthly)", serviceCode: "GST_RETURNS", authority: "GST", frequency: "MONTHLY", dueRule: "11th of next month" },
  { code: "GSTR3B_M", name: "GSTR-3B (Monthly)", serviceCode: "GST_RETURNS", authority: "GST", frequency: "MONTHLY", dueRule: "20th of next month" },
  { code: "GSTR9", name: "GSTR-9 Annual Return", serviceCode: "GST_RETURNS", authority: "GST", frequency: "ANNUAL", dueRule: "31 Dec after FY end" },
  { code: "TDS_24Q", name: "TDS Return 24Q", serviceCode: "TDS_RETURNS", authority: "TDS", frequency: "QUARTERLY", dueRule: "31st of month after quarter" },
  { code: "TDS_26Q", name: "TDS Return 26Q", serviceCode: "TDS_RETURNS", authority: "TDS", frequency: "QUARTERLY", dueRule: "31st of month after quarter" },
  { code: "ADV_TAX", name: "Advance Tax Instalment", serviceCode: "ITR_FILING", authority: "INCOME_TAX", frequency: "QUARTERLY", dueRule: "15 Jun / Sep / Dec / Mar" },
  { code: "ITR_NON_AUDIT", name: "ITR (Non-audit)", serviceCode: "ITR_FILING", authority: "INCOME_TAX", frequency: "ANNUAL", dueRule: "31 July" },
  { code: "TAX_AUDIT_3CD", name: "Tax Audit Report 3CD", serviceCode: "TAX_AUDIT", authority: "INCOME_TAX", frequency: "ANNUAL", dueRule: "30 September" },
  { code: "AOC4", name: "AOC-4 Financial Statements", serviceCode: "ROC_ANNUAL", authority: "ROC", frequency: "ANNUAL", dueRule: "30 days from AGM" },
  { code: "MGT7", name: "MGT-7 Annual Return", serviceCode: "ROC_ANNUAL", authority: "ROC", frequency: "ANNUAL", dueRule: "60 days from AGM" },
]

export const serviceShortLabel: Record<string, string> = {
  GST_RETURNS: "GST",
  ITR_FILING: "ITR",
  TDS_RETURNS: "TDS",
  STAT_AUDIT: "Audit",
  TAX_AUDIT: "Tax Audit",
  ROC_ANNUAL: "ROC",
  BOOKKEEPING: "Books",
  ADVISORY: "Advisory",
}

export function serviceByCode(code: string): ServiceOffering {
  return services.find((s) => s.code === code) ?? services[0]
}
