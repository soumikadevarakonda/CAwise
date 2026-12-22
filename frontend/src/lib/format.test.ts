import { describe, expect, it } from "vitest"
import { formatINR, formatINRCompact, formatRelativeDays, initials, maskIdentifier } from "./format"
import { GSTIN_REGEX, PAN_REGEX } from "./validators"

describe("formatINR", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(125000)).toBe("₹1,25,000.00")
    expect(formatINR(35400000, { whole: true })).toBe("₹3,54,00,000")
  })
})

describe("formatINRCompact", () => {
  it("abbreviates thousands, lakhs and crores", () => {
    expect(formatINRCompact(85000)).toBe("₹85K")
    expect(formatINRCompact(420000)).toBe("₹4.2 L")
    expect(formatINRCompact(13500000)).toBe("₹1.35 Cr")
    expect(formatINRCompact(500)).toBe("₹500")
  })
})

describe("maskIdentifier", () => {
  it("masks PAN keeping a recognisable prefix and suffix", () => {
    expect(maskIdentifier("AABCS1234K")).toBe("AAB•••••4K")
  })
  it("masks GSTIN keeping state code + PAN prefix", () => {
    expect(maskIdentifier("27AABCS1234K1Z5")).toBe("27AAB•••••••1Z5")
  })
  it("handles empty values", () => {
    expect(maskIdentifier(null)).toBe("—")
  })
})

describe("formatRelativeDays", () => {
  const now = new Date(2026, 10, 26)
  it("describes nearby dates", () => {
    expect(formatRelativeDays("2026-11-26", now)).toBe("Today")
    expect(formatRelativeDays("2026-11-27", now)).toBe("Tomorrow")
    expect(formatRelativeDays("2026-11-29", now)).toBe("in 3 days")
    expect(formatRelativeDays("2026-11-20", now)).toBe("6 days ago")
  })
})

describe("initials", () => {
  it("drops the CA prefix", () => {
    expect(initials("CA Rajesh Mehta")).toBe("RM")
  })
})

describe("statutory validators", () => {
  it("validates PAN and GSTIN formats", () => {
    expect(PAN_REGEX.test("AABCS1234K")).toBe(true)
    expect(PAN_REGEX.test("AABCS1234")).toBe(false)
    expect(GSTIN_REGEX.test("27AABCS1234K1Z5")).toBe(true)
    expect(GSTIN_REGEX.test("27AABCS1234K1X5")).toBe(false)
  })
})
