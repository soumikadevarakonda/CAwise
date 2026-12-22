// Indian statutory identifier formats. Must stay identical to backend IndianFormats (Phase 3).
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
export const TAN_REGEX = /^[A-Z]{4}[0-9]{5}[A-Z]$/
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/
export const MOBILE_REGEX = /^[6-9][0-9]{9}$/
