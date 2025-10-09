export type CompanyStatus = "Not Started" | "In Progress" | "Complete"
export type TaskStatus = "Not Started" | "In Progress" | "Finaled"

export interface Company {
  company: string
  name: string
  om: string
  salesrep: string
  status: CompanyStatus
  statusClass: string
  percentage: number
  datestarted: string
  lastupdateom: string
  lastupdateuser: string
}

export interface CompanyContact {
  contact: string
  email: string
  phone: string
  role: string
  url: string
}

export interface Task {
  key: string
  name: string
  process: string
  status: TaskStatus
  date: string
  actionType: "email" | "complete" | "finalize" | "auto"
  actionLabel: string
  description: string
  completesOnSend?: boolean
}

export interface OnboardingManager {
  name: string
  email: string
  phone: string
  calendly: string
  company: string
  type: string
}

export interface SalesRep {
  name: string
  email: string
  phone: string
  calendly: string
  company: string
  type: string
}
