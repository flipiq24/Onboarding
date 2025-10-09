"use client"

import type React from "react"

import { useState } from "react"
import type { OnboardingManager, SalesRep } from "@/lib/types"

interface AdminViewProps {
  onboardingManagers: OnboardingManager[]
  setOnboardingManagers: (managers: OnboardingManager[]) => void
  salesReps: SalesRep[]
  setSalesReps: (reps: SalesRep[]) => void
  onBackToDashboard: () => void
}

export function AdminView({
  onboardingManagers,
  setOnboardingManagers,
  salesReps,
  setSalesReps,
  onBackToDashboard,
}: AdminViewProps) {
  const [showAddOMModal, setShowAddOMModal] = useState(false)
  const [showAddSalesRepModal, setShowAddSalesRepModal] = useState(false)

  const handleAddOM = (formData: any) => {
    const newOM: OnboardingManager = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      calendly: formData.calendly,
      company: formData.company,
      type: formData.type,
    }
    setOnboardingManagers([...onboardingManagers, newOM])
    setShowAddOMModal(false)
  }

  const handleAddSalesRep = (formData: any) => {
    const newRep: SalesRep = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      calendly: formData.calendly,
      company: formData.company,
      type: formData.type,
    }
    setSalesReps([...salesReps, newRep])
    setShowAddSalesRepModal(false)
  }

  return (
    <div className="flex-1 p-8">
      <div className="mb-5">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            onBackToDashboard()
          }}
          className="text-blue-500 hover:underline text-sm"
        >
          Dashboard
        </a>
        <span className="text-gray-500 mx-2">&gt;</span>
        <span className="text-gray-700 text-sm">Admin Settings</span>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Admin Management</h2>
        <button
          onClick={onBackToDashboard}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* OM Profiles Section */}
      <div className="mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 flex items-center justify-between">
          <h3 className="text-base font-semibold">Onboarding Manager Profiles</h3>
          <button
            onClick={() => setShowAddOMModal(true)}
            className="px-5 py-2.5 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            Add OM
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Name
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Email
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Phone
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Calendly Link
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Company
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Type
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {onboardingManagers.map((om) => (
                <tr key={om.name} className="border-b border-gray-100">
                  <td className="px-4 py-4 text-sm font-semibold text-gray-900">{om.name}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{om.email}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{om.phone}</td>
                  <td className="px-4 py-4 text-sm">
                    <a
                      href={om.calendly}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      {om.calendly.replace("https://", "")}
                    </a>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{om.company}</td>
                  <td className="px-4 py-4 text-sm">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      {om.type}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <button className="px-2.5 py-1 border border-blue-500 text-blue-500 rounded text-xs hover:bg-blue-500 hover:text-white transition-colors mr-2">
                      Edit
                    </button>
                    <button className="px-2.5 py-1 border border-gray-300 text-gray-600 rounded text-xs hover:bg-gray-50 transition-colors">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sales Rep Profiles Section */}
      <div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 flex items-center justify-between">
          <h3 className="text-base font-semibold">Sales Rep Profiles</h3>
          <button
            onClick={() => setShowAddSalesRepModal(true)}
            className="px-5 py-2.5 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            Add Sales Rep
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Name
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Email
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Phone
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Calendly Link
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Company
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Type
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {salesReps.map((rep) => (
                <tr key={rep.name} className="border-b border-gray-100">
                  <td className="px-4 py-4 text-sm font-semibold text-gray-900">{rep.name}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{rep.email}</td>
                  <td className="px-4 py-4 text-sm text-gray-900">{rep.phone}</td>
                  <td className="px-4 py-4 text-sm">
                    <a
                      href={rep.calendly}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      {rep.calendly.replace("https://", "")}
                    </a>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{rep.company}</td>
                  <td className="px-4 py-4 text-sm">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      {rep.type}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <button className="px-2.5 py-1 border border-blue-500 text-blue-500 rounded text-xs hover:bg-blue-500 hover:text-white transition-colors mr-2">
                      Edit
                    </button>
                    <button className="px-2.5 py-1 border border-gray-300 text-gray-600 rounded text-xs hover:bg-gray-50 transition-colors">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add OM Modal */}
      {showAddOMModal && (
        <AddStaffModal title="Add Onboarding Manager" onClose={() => setShowAddOMModal(false)} onSubmit={handleAddOM} />
      )}

      {/* Add Sales Rep Modal */}
      {showAddSalesRepModal && (
        <AddStaffModal
          title="Add Sales Rep"
          onClose={() => setShowAddSalesRepModal(false)}
          onSubmit={handleAddSalesRep}
        />
      )}
    </div>
  )
}

function AddStaffModal({ title, onClose, onSubmit }: any) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    calendly: "",
    company: "FlipIQ",
    type: "In-house",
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
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone *</label>
                <input
                  type="tel"
                  required
                  placeholder="(555) 123-4567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Calendly Link *</label>
              <input
                type="url"
                required
                placeholder="https://calendly.com/your-name"
                value={formData.calendly}
                onChange={(e) => setFormData({ ...formData, calendly: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Company *</label>
                <input
                  type="text"
                  required
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Type *</label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="In-house">In-house</option>
                  <option value="Contractor">Contractor</option>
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
              {title.includes("OM") ? "Add OM" : "Add Sales Rep"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
