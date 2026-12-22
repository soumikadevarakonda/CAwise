import type { AiStatus, DocumentCategory, VerificationStatus } from "@/types/enums"

export interface ExtractedField {
  label: string
  value: string
  confidence: number
}

export interface AiFlag {
  type: "PAN_MISMATCH" | "GSTIN_MISMATCH" | "CATEGORY_MISMATCH" | "INFO"
  message: string
}

export interface DemoDocument {
  id: number
  title: string
  clientId: number
  category: DocumentCategory
  fileName: string
  contentType: "application/pdf" | "image/jpeg" | "image/png"
  sizeBytes: number
  financialYear: string | null
  uploadedById: number
  uploadedAt: string
  verificationStatus: VerificationStatus
  aiStatus: AiStatus
  ai?: {
    detectedType: string
    summary: string
    fields: ExtractedField[]
    flags: AiFlag[]
    processedAt: string
  }
}

export const categoryLabels: Record<DocumentCategory, string> = {
  PAN_CARD: "PAN Card",
  AADHAAR: "Aadhaar",
  GST_CERTIFICATE: "GST Certificate",
  BANK_STATEMENT: "Bank Statement",
  FORM_16: "Form 16",
  FORM_26AS_AIS: "Form 26AS / AIS",
  PURCHASE_SALES_INVOICE: "Purchase / Sales Invoice",
  FINANCIAL_STATEMENT: "Financial Statement",
  ITR_ACKNOWLEDGEMENT: "ITR Acknowledgement",
  OTHER: "Other",
}

export const documents: DemoDocument[] = [
  {
    id: 301, title: "GST Registration Certificate", clientId: 1, category: "GST_CERTIFICATE", fileName: "REG-06_Sharma_Traders.pdf", contentType: "application/pdf", sizeBytes: 412_000, financialYear: null, uploadedById: 4, uploadedAt: "2026-11-25T10:14:00", verificationStatus: "VERIFIED", aiStatus: "COMPLETED",
    ai: {
      detectedType: "GST Registration Certificate (Form REG-06)",
      summary: "Certificate of registration for Sharma Traders, a proprietorship in Pune, Maharashtra. Registration is active and regular (not composition).",
      fields: [
        { label: "GSTIN", value: "27BQKPS4821L1ZK", confidence: 0.99 },
        { label: "Legal name", value: "ANIL RAMESH SHARMA", confidence: 0.97 },
        { label: "Trade name", value: "SHARMA TRADERS", confidence: 0.98 },
        { label: "Constitution", value: "Proprietorship", confidence: 0.95 },
        { label: "Date of liability", value: "12 Apr 2021", confidence: 0.93 },
        { label: "Principal place of business", value: "Shop 14, Market Yard, Pune 411037", confidence: 0.88 },
      ],
      flags: [{ type: "INFO", message: "GSTIN and PAN match the client record." }],
      processedAt: "2026-11-25T10:14:38",
    },
  },
  {
    id: 302, title: "PAN Card — Director", clientId: 2, category: "PAN_CARD", fileName: "PAN_M_Patwardhan.jpg", contentType: "image/jpeg", sizeBytes: 286_000, financialYear: null, uploadedById: 5, uploadedAt: "2026-11-24T16:02:00", verificationStatus: "PENDING", aiStatus: "COMPLETED",
    ai: {
      detectedType: "PAN Card (Individual)",
      summary: "PAN card of an individual director. The PAN belongs to an individual and does not match the company's PAN on record — likely a director KYC document rather than the entity PAN.",
      fields: [
        { label: "Name", value: "MEERA SUHAS PATWARDHAN", confidence: 0.98 },
        { label: "PAN", value: "ALWPP6634D", confidence: 0.99 },
        { label: "Father's name", value: "SUHAS GOPAL JOSHI", confidence: 0.91 },
        { label: "Date of birth", value: "14/03/1979", confidence: 0.96 },
      ],
      flags: [{ type: "PAN_MISMATCH", message: "Extracted PAN ALWPP6634D differs from client PAN AAFCD7732M. Recategorise as director KYC or upload the company PAN." }],
      processedAt: "2026-11-24T16:02:21",
    },
  },
  {
    id: 303, title: "HDFC Current A/c Statement — Oct 2026", clientId: 1, category: "BANK_STATEMENT", fileName: "HDFC_Oct2026.pdf", contentType: "application/pdf", sizeBytes: 1_830_000, financialYear: "2026-27", uploadedById: 4, uploadedAt: "2026-11-23T11:40:00", verificationStatus: "VERIFIED", aiStatus: "COMPLETED",
    ai: {
      detectedType: "Bank Statement",
      summary: "HDFC Bank current account statement for October 2026 with 184 transactions. Credits are concentrated in the first and last week; two cash deposits above ₹2 lakh may need explanation for Sec 269ST review.",
      fields: [
        { label: "Bank", value: "HDFC Bank Ltd", confidence: 0.99 },
        { label: "Account number", value: "XXXXXXXX4417", confidence: 0.97 },
        { label: "Period", value: "01 Oct 2026 – 31 Oct 2026", confidence: 0.98 },
        { label: "Opening balance", value: "₹3,42,118.50", confidence: 0.95 },
        { label: "Total credits", value: "₹18,74,560.00", confidence: 0.93 },
        { label: "Total debits", value: "₹17,96,204.75", confidence: 0.93 },
        { label: "Closing balance", value: "₹4,20,473.75", confidence: 0.96 },
      ],
      flags: [{ type: "INFO", message: "2 cash deposits exceed ₹2,00,000 (05 Oct, 28 Oct)." }],
      processedAt: "2026-11-23T11:41:02",
    },
  },
  {
    id: 304, title: "Form 16 — FY 2025-26", clientId: 5, category: "FORM_16", fileName: "Form16_FY2025-26.pdf", contentType: "application/pdf", sizeBytes: 640_000, financialYear: "2025-26", uploadedById: 3, uploadedAt: "2026-11-21T09:12:00", verificationStatus: "VERIFIED", aiStatus: "COMPLETED",
    ai: {
      detectedType: "Form 16 (Part A & B)",
      summary: "Salary TDS certificate issued by Ruby Hall Clinic for AY 2026-27. TDS in Part A reconciles with Part B; deductions under 80C and 80D claimed.",
      fields: [
        { label: "Employer", value: "Ruby Hall Clinic", confidence: 0.97 },
        { label: "Employer TAN", value: "PNER07712C", confidence: 0.96 },
        { label: "Employee PAN", value: "AJTPD5521Q", confidence: 0.99 },
        { label: "Assessment year", value: "2026-27", confidence: 0.99 },
        { label: "Gross salary", value: "₹28,40,000", confidence: 0.94 },
        { label: "Total TDS", value: "₹5,62,320", confidence: 0.95 },
      ],
      flags: [{ type: "INFO", message: "Employee PAN matches client record." }],
      processedAt: "2026-11-21T09:12:44",
    },
  },
  {
    id: 305, title: "Purchase invoice — Reliance Polymers", clientId: 6, category: "PURCHASE_SALES_INVOICE", fileName: "INV_RP_88412.pdf", contentType: "application/pdf", sizeBytes: 198_000, financialYear: "2026-27", uploadedById: 6, uploadedAt: "2026-11-26T08:55:00", verificationStatus: "PENDING", aiStatus: "PROCESSING",
  },
  {
    id: 306, title: "Audited Financial Statements FY 2025-26", clientId: 13, category: "FINANCIAL_STATEMENT", fileName: "BACL_FS_FY26_signed.pdf", contentType: "application/pdf", sizeBytes: 4_720_000, financialYear: "2025-26", uploadedById: 2, uploadedAt: "2026-11-19T18:20:00", verificationStatus: "VERIFIED", aiStatus: "COMPLETED",
    ai: {
      detectedType: "Audited Financial Statements",
      summary: "Signed financial statements of Bharat Auto Components Ltd for FY 2025-26. Revenue grew 14% year-on-year; unqualified audit opinion.",
      fields: [
        { label: "Entity", value: "Bharat Auto Components Ltd", confidence: 0.98 },
        { label: "Period", value: "FY 2025-26", confidence: 0.99 },
        { label: "Revenue from operations", value: "₹212.4 Cr", confidence: 0.92 },
        { label: "Net profit", value: "₹18.7 Cr", confidence: 0.9 },
        { label: "Total assets", value: "₹164.9 Cr", confidence: 0.89 },
      ],
      flags: [],
      processedAt: "2026-11-19T18:22:10",
    },
  },
  { id: 307, title: "Aadhaar — Proprietor", clientId: 23, category: "AADHAAR", fileName: "Aadhaar_K_Bhatia.pdf", contentType: "application/pdf", sizeBytes: 220_000, financialYear: null, uploadedById: 5, uploadedAt: "2026-11-18T12:05:00", verificationStatus: "VERIFIED", aiStatus: "NOT_REQUESTED" },
  {
    id: 308, title: "AIS — AY 2026-27", clientId: 11, category: "FORM_26AS_AIS", fileName: "AIS_AY2026-27.pdf", contentType: "application/pdf", sizeBytes: 905_000, financialYear: "2025-26", uploadedById: 4, uploadedAt: "2026-11-22T15:30:00", verificationStatus: "PENDING", aiStatus: "COMPLETED",
    ai: {
      detectedType: "Annual Information Statement",
      summary: "AIS shows salary, interest and securities transactions. Dividend income of ₹42,180 is reported but not yet captured in the draft computation.",
      fields: [
        { label: "PAN", value: "BDMPM7712R", confidence: 0.99 },
        { label: "Assessment year", value: "2026-27", confidence: 0.99 },
        { label: "TDS/TCS credit", value: "₹1,84,600", confidence: 0.93 },
        { label: "Reported dividend", value: "₹42,180", confidence: 0.9 },
        { label: "Deductors", value: "4", confidence: 0.95 },
      ],
      flags: [{ type: "INFO", message: "Dividend income in AIS not reflected in computation." }],
      processedAt: "2026-11-22T15:31:12",
    },
  },
  { id: 309, title: "Sales register — Oct 2026", clientId: 14, category: "OTHER", fileName: "Sales_Oct26.xlsx", contentType: "application/pdf", sizeBytes: 352_000, financialYear: "2026-27", uploadedById: 6, uploadedAt: "2026-11-09T10:00:00", verificationStatus: "VERIFIED", aiStatus: "NOT_SUPPORTED" },
  { id: 310, title: "ITR-V Acknowledgement AY 2026-27", clientId: 3, category: "ITR_ACKNOWLEDGEMENT", fileName: "ITRV_Kulkarni.pdf", contentType: "application/pdf", sizeBytes: 120_000, financialYear: "2025-26", uploadedById: 3, uploadedAt: "2026-10-31T19:44:00", verificationStatus: "VERIFIED", aiStatus: "NOT_REQUESTED" },
  { id: 311, title: "Cancelled cheque", clientId: 12, category: "OTHER", fileName: "cheque_greenleaf.png", contentType: "image/png", sizeBytes: 540_000, financialYear: null, uploadedById: 4, uploadedAt: "2026-11-12T13:17:00", verificationStatus: "REJECTED", aiStatus: "FAILED" },
  { id: 312, title: "GST Certificate — Jaipur unit", clientId: 20, category: "GST_CERTIFICATE", fileName: "REG06_Sunrise.pdf", contentType: "application/pdf", sizeBytes: 388_000, financialYear: null, uploadedById: 2, uploadedAt: "2026-11-26T09:30:00", verificationStatus: "PENDING", aiStatus: "QUEUED" },
]
