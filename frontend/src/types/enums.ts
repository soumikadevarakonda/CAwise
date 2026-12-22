// Shared enums mirroring the planned backend enums (PROJECT_STRUCTURE.md §8).
// Kept as string-literal unions so they serialise identically to Java enums.

export type Role = "ADMIN" | "MANAGER" | "STAFF"

export type ClientStatus = "ONBOARDING" | "ACTIVE" | "INACTIVE" | "ARCHIVED"

export type EntityType =
  | "INDIVIDUAL"
  | "HUF"
  | "PROPRIETORSHIP"
  | "PARTNERSHIP"
  | "LLP"
  | "PRIVATE_LIMITED"
  | "PUBLIC_LIMITED"
  | "TRUST"

export type ServiceCategory = "GST" | "INCOME_TAX" | "TDS" | "AUDIT" | "ROC" | "ACCOUNTING" | "ADVISORY"

export type BillingFrequency = "ONE_TIME" | "MONTHLY" | "QUARTERLY" | "ANNUAL"

export type EngagementStatus = "PROPOSED" | "ACTIVE" | "ON_HOLD" | "COMPLETED" | "CANCELLED"

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "WAITING_ON_CLIENT"
  | "UNDER_REVIEW"
  | "COMPLETED"
  | "CANCELLED"

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export type Authority = "GST" | "INCOME_TAX" | "TDS" | "ROC" | "OTHER"

export type DocumentCategory =
  | "PAN_CARD"
  | "AADHAAR"
  | "GST_CERTIFICATE"
  | "BANK_STATEMENT"
  | "FORM_16"
  | "FORM_26AS_AIS"
  | "PURCHASE_SALES_INVOICE"
  | "FINANCIAL_STATEMENT"
  | "ITR_ACKNOWLEDGEMENT"
  | "OTHER"

export type VerificationStatus = "PENDING" | "VERIFIED" | "REJECTED"

export type AiStatus = "NOT_REQUESTED" | "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED" | "NOT_SUPPORTED"

export type InvoiceStatus = "DRAFT" | "ISSUED" | "PARTIALLY_PAID" | "PAID" | "CANCELLED"

export type NotificationType =
  | "TASK_ASSIGNED"
  | "TASK_SUBMITTED_FOR_REVIEW"
  | "TASK_DUE_SOON"
  | "TASK_OVERDUE"
  | "DOCUMENT_UPLOADED"
  | "DOCUMENT_ANALYSIS_COMPLETED"
  | "INVOICE_OVERDUE"
  | "PAYMENT_RECEIVED"
