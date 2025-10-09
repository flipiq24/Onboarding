"use client"

import type React from "react"

import { useState, useMemo } from "react"
import type { Company, CompanyContact, OnboardingManager, SalesRep } from "@/lib/types"

interface DashboardViewProps {
  companies: Company[]
  setCompanies: (companies: Company[]) => void
  companyContacts: Record<string, CompanyContact>
  setCompanyContacts: (contacts: Record<string, CompanyContact>) => void
  onboardingManagers: OnboardingManager[]
  salesReps: SalesRep[]
  onViewChecklist: (companyName: string) => void
  searchQuery: string
}

export function DashboardView({
  companies,
  setCompanies,
  companyContacts,
  setCompanyContacts,
  onboardingManagers,
  salesReps,
  onViewChecklist,
  searchQuery,
}: DashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState("all")
  const [companyFilter, setCompanyFilter] = useState("all")
  const [omFilter, setOmFilter] = useState("all")
  const [salesRepFilter, setSalesRepFilter] = useState("all")
  const [showAddModal, setShowAddModal] = useState(false)

  // Calculate stats
  const stats = {
    total: companies.length,
    notStarted: companies.filter((c) => c.status === "Not Started").length,
    inProgress: companies.filter((c) => c.status === "In Progress").length,
    complete: companies.filter((c) => c.status === "Complete").length,
  }

  // Filter companies
  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      // Status filter
      if (statusFilter !== "all") {
        const statusMap: Record<string, string> = {
          "not-started": "Not Started",
          "in-progress": "In Progress",
          complete: "Complete",
        }
        if (company.status !== statusMap[statusFilter]) return false
      }

      // Company filter
      if (companyFilter !== "all" && company.company !== companyFilter) return false

      // OM filter
      if (omFilter !== "all" && company.om !== omFilter) return false

      // Sales Rep filter
      if (salesRepFilter !== "all" && company.salesrep !== salesRepFilter) return false

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          company.company.toLowerCase().includes(query) ||
          company.name.toLowerCase().includes(query) ||
          company.om.toLowerCase().includes(query) ||
          company.salesrep.toLowerCase().includes(query)
        )
      }

      return true
    })
  }, [companies, statusFilter, companyFilter, omFilter, salesRepFilter, searchQuery])

  // Get companies for dropdown based on status filter
  const companiesForDropdown = useMemo(() => {
    if (statusFilter === "all") return companies
    const statusMap: Record<string, string> = {
      "not-started": "Not Started",
      "in-progress": "In Progress",
      complete: "Complete",
    }
    return companies.filter((c) => c.status === statusMap[statusFilter])
  }, [companies, statusFilter])

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status)
    setCompanyFilter("all")
  }

  const handleAddCompany = (formData: any) => {
    const today = new Date().toISOString().split("T")[0]

    const newCompany: Company = {
      company: formData.companyName,
      name: formData.contactName,
      om: formData.om,
      salesrep: formData.salesRep,
      status: "Not Started",
      statusClass: "status-not-started",
      percentage: 0,
      datestarted: today,
      lastupdateom: today,
      lastupdateuser: "-",
    }

    setCompanies([...companies, newCompany])

    setCompanyContacts({
      ...companyContacts,
      [formData.companyName]: {
        contact: formData.contactName,
        email: formData.contactEmail,
        phone: formData.contactPhone,
        role: formData.contactRole,
        url: formData.companyUrl,
      },
    })

    setShowAddModal(false)
  }

  return (
    <div className="flex-1 p-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-5">Companies</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <button
          onClick={() => handleStatusFilterChange("all")}
          className={`bg-white border rounded-lg p-5 text-center transition-all ${
            statusFilter === "all"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-500 hover:shadow-sm"
          }`}
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Total</div>
          <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
        </button>

        <button
          onClick={() => handleStatusFilterChange("not-started")}
          className={`bg-white border rounded-lg p-5 text-center transition-all ${
            statusFilter === "not-started"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-500 hover:shadow-sm"
          }`}
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Not Started</div>
          <div className="text-3xl font-bold text-gray-400">{stats.notStarted}</div>
        </button>

        <button
          onClick={() => handleStatusFilterChange("in-progress")}
          className={`bg-white border rounded-lg p-5 text-center transition-all ${
            statusFilter === "in-progress"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-500 hover:shadow-sm"
          }`}
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">In Progress</div>
          <div className="text-3xl font-bold text-amber-500">{stats.inProgress}</div>
        </button>

        <button
          onClick={() => handleStatusFilterChange("complete")}
          className={`bg-white border rounded-lg p-5 text-center transition-all ${
            statusFilter === "complete"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-500 hover:shadow-sm"
          }`}
        >
          <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-2">Complete</div>
          <div className="text-3xl font-bold text-green-500">{stats.complete}</div>
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="not-started">Not Started</option>
            <option value="in-progress">In Progress</option>
            <option value="complete">Complete</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Companies</option>
            {companiesForDropdown.map((company) => (
              <option key={company.company} value={company.company}>
                {company.company}
              </option>
            ))}
          </select>

          <select
            value={omFilter}
            onChange={(e) => setOmFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All OM</option>
            {onboardingManagers.map((om) => (
              <option key={om.name} value={om.name}>
                {om.name}
              </option>
            ))}
          </select>

          <select
            value={salesRepFilter}
            onChange={(e) => setSalesRepFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Sales Rep</option>
            {salesReps.map((rep) => (
              <option key={rep.name} value={rep.name}>
                {rep.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
        >
          Add Company
        </button>
      </div>

      {/* Companies Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Company
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">OM(S)</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Sales Rep
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Status
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Date Started
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Last Update by OM
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Last Update by User
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredCompanies.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-10 text-gray-500">
                  No companies found with this filter
                </td>
              </tr>
            ) : (
              filteredCompanies.map((company) => (
                <tr key={company.company} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4 text-sm font-semibold text-gray-900">{company.company}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.name}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.om}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.salesrep}</td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        company.status === "Not Started"
                          ? "bg-gray-100 text-gray-700"
                          : company.status === "In Progress"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {company.status}
                    </span>
                    <div className="text-xs text-gray-500 mt-1">{company.percentage}% Complete</div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.datestarted}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.lastupdateom}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{company.lastupdateuser}</td>
                  <td className="px-4 py-4 text-sm">
                    <button
                      onClick={() => onViewChecklist(company.company)}
                      className="px-3.5 py-1.5 border border-blue-500 text-blue-500 rounded-md text-xs font-medium hover:bg-blue-500 hover:text-white transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Company Modal */}
      {showAddModal && (
        <AddCompanyModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddCompany}
          onboardingManagers={onboardingManagers}
          salesReps={salesReps}
        />
      )}
    </div>
  )
}

function AddCompanyModal({ onClose, onSubmit, onboardingManagers, salesReps }: any) {
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    contactRole: "",
    contactEmail: "",
    contactPhone: "",
    companyUrl: "",
    om: onboardingManagers[0]?.name || "",
    salesRep: salesReps[0]?.name || "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000]" onClick={onClose}>
      <div
        className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Add New Company</h3>
          <button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name *</label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Name *</label>
                <input
                  type="text"
                  required
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Role *</label>
                <select
                  required
                  value={formData.contactRole}
                  onChange={(e) => setFormData({ ...formData, contactRole: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Role</option>
                  <option value="Principal">Principal</option>
                  <option value="Manager">Manager</option>
                  <option value="Partner">Partner</option>
                  <option value="Acquisition Manager">Acquisition Manager</option>
                  <option value="Acquisition Associate">Acquisition Associate</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Email *</label>
                <input
                  type="email"
                  required
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="(555) 123-4567"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company URL</label>
              <input
                type="text"
                placeholder="example.com"
                value={formData.companyUrl}
                onChange={(e) => setFormData({ ...formData, companyUrl: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Onboarding Manager *</label>
                <select
                  required
                  value={formData.om}
                  onChange={(e) => setFormData({ ...formData, om: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {onboardingManagers.map((om: OnboardingManager) => (
                    <option key={om.name} value={om.name}>
                      {om.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Sales Rep *</label>
                <select
                  required
                  value={formData.salesRep}
                  onChange={(e) => setFormData({ ...formData, salesRep: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {salesReps.map((rep: SalesRep) => (
                    <option key={rep.name} value={rep.name}>
                      {rep.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 mt-6 pt-5 border-t border-gray-200 bg-gray-50 -mx-6 -mb-6 px-6 py-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
            >
              Add Company
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
