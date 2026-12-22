import type { Role } from "@/types/enums"

export interface TeamMember {
  id: number
  name: string
  email: string
  role: Role
  designation: string
  phone: string
  active: boolean
}

export const team: TeamMember[] = [
  { id: 1, name: "CA Rajesh Mehta", email: "rajesh.mehta@mehtaiyer.in", role: "ADMIN", designation: "Managing Partner", phone: "98220 41536", active: true },
  { id: 2, name: "CA Priya Iyer", email: "priya.iyer@mehtaiyer.in", role: "MANAGER", designation: "Audit Partner", phone: "98900 12874", active: true },
  { id: 3, name: "CA Arjun Nair", email: "arjun.nair@mehtaiyer.in", role: "MANAGER", designation: "Tax Manager", phone: "97653 20418", active: true },
  { id: 4, name: "Sneha Kulkarni", email: "sneha.k@mehtaiyer.in", role: "STAFF", designation: "Senior Associate", phone: "88054 77120", active: true },
  { id: 5, name: "Rohan Desai", email: "rohan.d@mehtaiyer.in", role: "STAFF", designation: "Article Assistant", phone: "90110 35642", active: true },
  { id: 6, name: "Ananya Rao", email: "ananya.r@mehtaiyer.in", role: "STAFF", designation: "GST Associate", phone: "70209 88413", active: true },
  { id: 7, name: "Vikram Joshi", email: "vikram.j@mehtaiyer.in", role: "STAFF", designation: "Article Assistant", phone: "82370 51209", active: false },
]

/** The signed-in user shown in the shell (no authentication until Phase 2). */
export const currentUser = team[0]

export function memberById(id: number): TeamMember {
  return team.find((m) => m.id === id) ?? team[0]
}

export const firmProfile = {
  firmName: "Mehta Iyer & Associates",
  tagline: "Chartered Accountants",
  frn: "128456W",
  pan: "AAPFM4821K",
  gstin: "27AAPFM4821K1ZQ",
  addressLine1: "402, Kalpataru Square, Senapati Bapat Road",
  city: "Pune",
  stateCode: "27",
  state: "Maharashtra",
  pincode: "411016",
  email: "office@mehtaiyer.in",
  phone: "020 2567 4410",
  invoicePrefix: "MIA",
  paymentTermsDays: 15,
  bankName: "HDFC Bank, FC Road",
  bankAccount: "50200041876321",
  ifsc: "HDFC0000123",
  upiId: "mehtaiyer@hdfcbank",
}
