"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { DashboardView } from "@/components/dashboard-view"
import { AdminView } from "@/components/admin-view"
import { ChecklistView } from "@/components/checklist-view"
import {
  initialCompanies,
  initialCompanyContacts,
  initialTasks,
  initialOnboardingManagers,
  initialSalesReps,
  staffCalendlyLinks,
} from "@/lib/data"
import type { Company, CompanyContact, Task, OnboardingManager, SalesRep } from "@/lib/types"
import { Search } from "lucide-react"

export default function Page() {
  const [currentView, setCurrentView] = useState<"dashboard" | "admin" | "checklist">("dashboard")
  const [companies, setCompanies] = useState<Company[]>(initialCompanies)
  const [companyContacts, setCompanyContacts] = useState<Record<string, CompanyContact>>(initialCompanyContacts)
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [onboardingManagers, setOnboardingManagers] = useState<OnboardingManager[]>(initialOnboardingManagers)
  const [salesReps, setSalesReps] = useState<SalesRep[]>(initialSalesReps)
  const [currentCompany, setCurrentCompany] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  const handleViewChecklist = (companyName: string) => {
    setCurrentCompany(companyName)
    setCurrentView("checklist")
    setSearchQuery("")
  }

  const handleBackToDashboard = () => {
    setCurrentView("dashboard")
    setCurrentCompany(null)
    setSearchQuery("")
  }

  const searchPlaceholder = currentView === "checklist" ? "Search tasks..." : "Search company/task..."

  return (
    <div className="flex min-h-screen">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />

      <main className="flex-1 ml-[175px] flex flex-col">
        {/* Top Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="text-[13px] text-gray-500 mb-0.5">Wednesday, October 08, 2025</div>
            <div className="text-xl font-semibold text-gray-900">Welcome, Josh Santos!</div>
          </div>

          <div className="flex-1 max-w-md mx-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="text-sm text-gray-500">Onboarding Manager</div>
        </div>

        {/* Content Area */}
        {currentView === "dashboard" && (
          <DashboardView
            companies={companies}
            setCompanies={setCompanies}
            companyContacts={companyContacts}
            setCompanyContacts={setCompanyContacts}
            onboardingManagers={onboardingManagers}
            salesReps={salesReps}
            onViewChecklist={handleViewChecklist}
            searchQuery={searchQuery}
          />
        )}

        {currentView === "admin" && (
          <AdminView
            onboardingManagers={onboardingManagers}
            setOnboardingManagers={setOnboardingManagers}
            salesReps={salesReps}
            setSalesReps={setSalesReps}
            onBackToDashboard={handleBackToDashboard}
          />
        )}

        {currentView === "checklist" && currentCompany && (
          <ChecklistView
            companyName={currentCompany}
            companies={companies}
            setCompanies={setCompanies}
            companyContacts={companyContacts}
            setCompanyContacts={setCompanyContacts}
            tasks={tasks}
            setTasks={setTasks}
            onboardingManagers={onboardingManagers}
            salesReps={salesReps}
            staffCalendlyLinks={staffCalendlyLinks}
            onBackToDashboard={handleBackToDashboard}
            searchQuery={searchQuery}
          />
        )}
      </main>
    </div>
  )
}
