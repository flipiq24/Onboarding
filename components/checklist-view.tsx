"use client"

import type React from "react"

import { useState, useMemo } from "react"
import type { Company, CompanyContact, Task, OnboardingManager, SalesRep } from "@/lib/types"

interface ChecklistViewProps {
  companyName: string
  companies: Company[]
  setCompanies: (companies: Company[]) => void
  companyContacts: Record<string, CompanyContact>
  setCompanyContacts: (contacts: Record<string, CompanyContact>) => void
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  onboardingManagers: OnboardingManager[]
  salesReps: SalesRep[]
  staffCalendlyLinks: Record<string, string>
  onBackToDashboard: () => void
  searchQuery: string
}

export function ChecklistView({
  companyName,
  companies,
  setCompanies,
  companyContacts,
  setCompanyContacts,
  tasks,
  setTasks,
  onboardingManagers,
  salesReps,
  staffCalendlyLinks,
  onBackToDashboard,
  searchQuery,
}: ChecklistViewProps) {
  const [statusFilter, setStatusFilter] = useState("all")
  const [companyFilter, setCompanyFilter] = useState(companyName)
  const [showTaskDetail, setShowTaskDetail] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [emailTask, setEmailTask] = useState<Task | null>(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showIncompleteModal, setShowIncompleteModal] = useState(false)

  const company = companies.find((c) => c.company === companyName)
  const contactData = companyContacts[companyName]

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Exclude the "Complete Onboarding" task from the list
      if (task.key === "complete_onboarding") return false

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          task.name.toLowerCase().includes(query) ||
          task.process.toLowerCase().includes(query) ||
          task.status.toLowerCase().includes(query)
        )
      }

      return true
    })
  }, [tasks, searchQuery])

  // Calculate progress
  const tasksToCount = tasks.filter((t) => t.key !== "complete_onboarding")
  const totalTasks = tasksToCount.length
  const completedTasks = tasksToCount.filter((t) => t.status === "Finaled").length
  const percentage = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setShowTaskDetail(true)
  }

  const handleMarkComplete = (taskKey: string) => {
    if (!confirm("Mark this task as complete?")) return

    const updatedTasks = tasks.map((t) =>
      t.key === taskKey ? { ...t, status: "Finaled" as const, date: new Date().toISOString().split("T")[0] } : t,
    )
    setTasks(updatedTasks)

    // Update company progress
    updateCompanyProgress(updatedTasks)
  }

  const handleOpenEmail = (task: Task) => {
    setEmailTask(task)
    setShowEmailModal(true)

    // Set to In Progress if not already
    if (task.status === "Not Started") {
      const updatedTasks = tasks.map((t) =>
        t.key === task.key ? { ...t, status: "In Progress" as const, date: new Date().toISOString().split("T")[0] } : t,
      )
      setTasks(updatedTasks)
      updateCompanyProgress(updatedTasks)
    }
  }

  const handleSendEmail = () => {
    if (!emailTask) return

    // If this email completes the task
    if (emailTask.completesOnSend) {
      const updatedTasks = tasks.map((t) =>
        t.key === emailTask.key
          ? { ...t, status: "Finaled" as const, date: new Date().toISOString().split("T")[0] }
          : t,
      )
      setTasks(updatedTasks)
      updateCompanyProgress(updatedTasks)
    }

    setShowEmailModal(false)
    setEmailTask(null)
    alert("Email sent successfully")
  }

  const handleCompleteOnboarding = () => {
    const incompleteTasks = tasksToCount.filter((t) => t.status !== "Finaled")

    if (incompleteTasks.length > 0) {
      setShowIncompleteModal(true)
    } else {
      if (confirm("Mark this company as fully onboarded and complete?")) {
        finalizeOnboarding()
      }
    }
  }

  const finalizeOnboarding = () => {
    // Mark complete onboarding task as finaled
    const updatedTasks = tasks.map((t) =>
      t.key === "complete_onboarding"
        ? { ...t, status: "Finaled" as const, date: new Date().toISOString().split("T")[0] }
        : t,
    )
    setTasks(updatedTasks)

    // Update company status to Complete
    const updatedCompanies = companies.map((c) =>
      c.company === companyName
        ? {
            ...c,
            status: "Complete" as const,
            statusClass: "status-complete",
            percentage: 100,
            lastupdateom: new Date().toISOString().split("T")[0],
          }
        : c,
    )
    setCompanies(updatedCompanies)

    alert("Onboarding completed! Company status updated to Complete.")
  }

  const updateCompanyProgress = (updatedTasks: Task[]) => {
    const tasksForCount = updatedTasks.filter((t) => t.key !== "complete_onboarding")
    const total = tasksForCount.length
    const completed = tasksForCount.filter((t) => t.status === "Finaled").length
    const pct = total ? Math.round((completed / total) * 100) : 0

    const updatedCompanies = companies.map((c) =>
      c.company === companyName
        ? {
            ...c,
            percentage: pct,
            lastupdateom: new Date().toISOString().split("T")[0],
          }
        : c,
    )
    setCompanies(updatedCompanies)
  }

  const handleEditCompany = (formData: any) => {
    const updatedCompanies = companies.map((c) =>
      c.company === companyName
        ? {
            ...c,
            company: formData.companyName,
            name: formData.contactName,
            om: formData.om,
            salesrep: formData.salesRep,
            lastupdateom: new Date().toISOString().split("T")[0],
          }
        : c,
    )
    setCompanies(updatedCompanies)

    // Update contact data
    const newContacts = { ...companyContacts }
    if (formData.companyName !== companyName) {
      delete newContacts[companyName]
    }
    newContacts[formData.companyName] = {
      contact: formData.contactName,
      email: formData.contactEmail,
      phone: formData.contactPhone,
      role: formData.contactRole,
      url: formData.companyUrl,
    }
    setCompanyContacts(newContacts)

    setShowEditModal(false)
    alert("Company updated successfully!")
  }

  const companiesForDropdown = useMemo(() => {
    if (statusFilter === "all") return companies
    const statusMap: Record<string, string> = {
      "not-started": "Not Started",
      "in-progress": "In Progress",
      complete: "Complete",
    }
    return companies.filter((c) => c.status === statusMap[statusFilter])
  }, [companies, statusFilter])

  const handleSwitchCompany = (newCompanyName: string) => {
    if (newCompanyName === "all") {
      alert("Please select a specific company to view details")
      return
    }
    window.location.reload() // Simple way to switch - in production you'd update the parent state
  }

  const allTasksComplete = tasksToCount.every((t) => t.status === "Finaled")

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
        <span className="text-gray-700 text-sm">{companyName}</span>
        <span className="text-gray-500 mx-2">&gt;</span>
        <span className="text-gray-700 text-sm">Onboarding Checklist</span>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="not-started">Not Started</option>
            <option value="in-progress">In Progress</option>
            <option value="complete">Complete</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => handleSwitchCompany(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Companies</option>
            {companiesForDropdown.map((c) => (
              <option key={c.company} value={c.company}>
                {c.company}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onBackToDashboard}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Progress Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-5">
        <div className="grid grid-cols-7 gap-5">
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">% Complete</div>
            <div className="text-3xl font-bold text-blue-500">{percentage}%</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Total Items</div>
            <div className="text-3xl font-bold text-gray-900">{totalTasks}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Items Completed</div>
            <div className="text-3xl font-bold text-green-500">{completedTasks}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Date Started</div>
            <div className="text-base font-semibold text-gray-900">{company?.datestarted || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Date Finaled</div>
            <div className="text-base font-semibold text-gray-900">
              {company?.status === "Complete" ? company.lastupdateom : "-"}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Last Update by OM</div>
            <div className="text-base font-semibold text-gray-900">{company?.lastupdateom || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 uppercase tracking-wide font-semibold mb-1">Last Login by User</div>
            <div className="text-base font-semibold text-gray-900">{company?.lastupdateuser || "-"}</div>
          </div>
        </div>
      </div>

      {/* Company Info */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-base font-semibold text-gray-900">Company Information</div>
          <button
            onClick={() => setShowEditModal(true)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
          >
            ✏ Edit Company
          </button>
        </div>

        <div className="grid grid-cols-4 gap-5 mb-4">
          <div>
            <div className="text-xs text-gray-500 mb-1">COMPANY</div>
            <div className="text-base font-semibold">{companyName}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">MAIN CONTACT</div>
            <div className="text-base font-semibold">{contactData?.contact || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">ASSIGNED OM</div>
            <div className="text-base font-semibold">{company?.om || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">SALES REP</div>
            <div className="text-base font-semibold">{company?.salesrep || "-"}</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-5 pt-4 border-t border-gray-200">
          <div>
            <div className="text-xs text-gray-500 mb-1">CONTACT EMAIL</div>
            <div className="text-sm">{contactData?.email || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">CONTACT PHONE</div>
            <div className="text-sm">{contactData?.phone || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">ROLE</div>
            <div className="text-sm">{contactData?.role || "-"}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">COMPANY URL</div>
            <a
              href={`https://${contactData?.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-500 hover:underline"
            >
              {contactData?.url || "-"}
            </a>
          </div>
        </div>
      </div>

      {/* Task Detail Panel */}
      {showTaskDetail && selectedTask && (
        <div className="bg-white border border-gray-200 rounded-lg p-5 mb-5">
          <div className="flex items-start justify-between mb-5">
            <h3 className="text-lg font-semibold">Task Details: {selectedTask.name}</h3>
            <button
              onClick={() => setShowTaskDetail(false)}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
            >
              ✕ Close
            </button>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <div className="text-xs text-gray-500 font-semibold mb-1">TASK NAME</div>
              <div className="text-sm mb-4">{selectedTask.name}</div>

              <div className="text-xs text-gray-500 font-semibold mb-1">PROCESS</div>
              <div className="text-sm mb-4">{selectedTask.process}</div>

              <div className="text-xs text-gray-500 font-semibold mb-1">STATUS</div>
              <div className="mb-4">
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                    selectedTask.status === "Not Started"
                      ? "bg-gray-100 text-gray-700"
                      : selectedTask.status === "In Progress"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                  }`}
                >
                  {selectedTask.status}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-gray-500 font-semibold mb-1">DATE COMPLETED</div>
              <div className="text-sm mb-4">{selectedTask.date || "-"}</div>

              <div className="text-xs text-gray-500 font-semibold mb-1">DESCRIPTION</div>
              <div className="text-sm text-gray-600 leading-relaxed">{selectedTask.description}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tasks Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-[35%]">
                Task Name
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-[30%]">
                Process / Action
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-[15%]">
                Status
              </th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-[20%]">
                Date
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-10 text-gray-500">
                  No tasks found matching your search
                </td>
              </tr>
            ) : (
              filteredTasks.map((task) => (
                <tr
                  key={task.key}
                  onClick={() => handleTaskClick(task)}
                  className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-4 text-sm font-semibold text-gray-900">{task.name}</td>
                  <td className="px-4 py-4 text-sm">
                    {task.actionType === "email" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleOpenEmail(task)
                        }}
                        className="px-3.5 py-1.5 bg-blue-500 text-white rounded-md text-xs font-semibold hover:bg-blue-600 transition-colors"
                      >
                        {task.actionLabel}
                      </button>
                    )}
                    {task.actionType === "complete" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkComplete(task.key)
                        }}
                        className="px-2.5 py-1 border border-blue-500 text-blue-500 rounded text-xs hover:bg-blue-500 hover:text-white transition-colors"
                      >
                        {task.actionLabel}
                      </button>
                    )}
                    {task.actionType === "auto" && <span className="text-xs text-gray-500">{task.process}</span>}
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        task.status === "Not Started"
                          ? "bg-gray-100 text-gray-700"
                          : task.status === "In Progress"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {task.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-900">{task.date || "-"}</td>
                </tr>
              ))
            )}

            {/* Complete Onboarding Row */}
            <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <td className="px-4 py-4 text-sm font-semibold text-gray-900">Complete Onboarding</td>
              <td className="px-4 py-4 text-sm">
                <button
                  onClick={handleCompleteOnboarding}
                  disabled={!allTasksComplete}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    allTasksComplete
                      ? "bg-blue-500 text-white hover:bg-blue-600"
                      : "bg-gray-200 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  Complete Onboarding
                </button>
              </td>
              <td className="px-4 py-4 text-sm">
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                    allTasksComplete ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {allTasksComplete ? "Ready" : "Not Started"}
                </span>
              </td>
              <td className="px-4 py-4 text-sm text-gray-900">-</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Email Modal */}
      {showEmailModal && emailTask && contactData && (
        <EmailModal
          task={emailTask}
          contactData={contactData}
          omName={company?.om || "Josh Santos"}
          calendlyLink={staffCalendlyLinks[company?.om || "Josh Santos"] || "https://calendly.com/your-link"}
          onClose={() => {
            setShowEmailModal(false)
            setEmailTask(null)
          }}
          onSend={handleSendEmail}
        />
      )}

      {/* Edit Company Modal */}
      {showEditModal && company && contactData && (
        <EditCompanyModal
          company={company}
          contactData={contactData}
          onboardingManagers={onboardingManagers}
          salesReps={salesReps}
          onClose={() => setShowEditModal(false)}
          onSubmit={handleEditCompany}
        />
      )}

      {/* Incomplete Tasks Modal */}
      {showIncompleteModal && (
        <IncompleteTasksModal
          incompleteTasks={tasksToCount.filter((t) => t.status !== "Finaled")}
          contactEmail={contactData?.email || ""}
          onClose={() => setShowIncompleteModal(false)}
        />
      )}
    </div>
  )
}

function EmailModal({ task, contactData, omName, calendlyLink, onClose, onSend }: any) {
  const [emailData, setEmailData] = useState(() => {
    const firstName = contactData.contact.split(" ")[0]

    let subject = ""
    let body = ""

    if (task.key === "send_invite") {
      subject = "Welcome to Command Onboarding"
      body = `Hi ${firstName},\n\nWelcome aboard! Click this link to set your password and access your portal:\n\n[Portal Login Link]\n\nIf you have any questions, feel free to schedule time with me: ${calendlyLink}\n\nThanks,\n${omName}\nOnboarding Team`
    } else if (task.key === "intro_call") {
      subject = "Schedule Your Intro Call"
      body = `Hi ${firstName},\n\nLet's schedule your intro call! Please use my calendar link to find a convenient time:\n\n${calendlyLink}\n\nLooking forward to connecting with you!\n\nThanks,\n${omName}\nOnboarding Team`
    } else {
      subject = `Regarding: ${task.name}`
      body = `Hi ${firstName},\n\n[Write your message here]\n\nIf you need to schedule time with me: ${calendlyLink}\n\nThanks,\n${omName}\nOnboarding Team`
    }

    return { to: contactData.email, subject, body }
  })

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000]" onClick={onClose}>
      <div
        className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold">{task.actionLabel || "Send Email"}</h3>
          <button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">To</label>
            <input
              type="email"
              value={emailData.to}
              onChange={(e) => setEmailData({ ...emailData, to: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Subject</label>
            <input
              type="text"
              value={emailData.subject}
              onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
            <textarea
              rows={8}
              value={emailData.body}
              onChange={(e) => setEmailData({ ...emailData, body: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-6 py-5 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSend}
            className="px-5 py-2 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            Send Email
          </button>
        </div>
      </div>
    </div>
  )
}

function EditCompanyModal({ company, contactData, onboardingManagers, salesReps, onClose, onSubmit }: any) {
  const [formData, setFormData] = useState({
    companyName: company.company,
    contactName: contactData.contact,
    contactRole: contactData.role,
    contactEmail: contactData.email,
    contactPhone: contactData.phone,
    companyUrl: contactData.url,
    om: company.om,
    salesRep: company.salesrep,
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
          <h3 className="text-lg font-semibold">Edit Company</h3>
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
                  {onboardingManagers.map((om: any) => (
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
                  {salesReps.map((rep: any) => (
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
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function IncompleteTasksModal({ incompleteTasks, contactEmail, onClose }: any) {
  const [sendReminder, setSendReminder] = useState(false)

  const handleSendReminder = () => {
    if (sendReminder) {
      alert(
        `Reminder email sent to ${contactEmail}:\n\n"Hi,\n\nThis is a friendly reminder to complete your dashboard setup items.\n\nIf you need any assistance, please let us know.\n\nThanks,\nOnboarding Team"`,
      )
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000]" onClick={onClose}>
      <div
        className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Incomplete Tasks</h3>
          <button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-600">
            ×
          </button>
        </div>

        <div className="p-6">
          <p className="mb-4 text-red-600 font-semibold">
            The following tasks must be completed before finalizing onboarding:
          </p>

          <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-md">
            <ul className="list-disc pl-5 space-y-2">
              {incompleteTasks.map((task: Task) => (
                <li key={task.key} className="text-red-700">
                  {task.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 mt-5 border-t border-gray-200">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={sendReminder}
                onChange={(e) => setSendReminder(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <span className="text-sm text-gray-700">
                Send reminder email to user to complete their dashboard items
              </span>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-6 py-5 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSendReminder}
            className="px-5 py-2 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            Send Reminder
          </button>
        </div>
      </div>
    </div>
  )
}
