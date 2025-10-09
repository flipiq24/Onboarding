"use client"

interface SidebarProps {
  currentView: "dashboard" | "admin" | "checklist"
  onViewChange: (view: "dashboard" | "admin") => void
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <div className="flex h-screen w-[175px] flex-col border-r border-gray-200 bg-white fixed left-0 top-0 z-50">
      <div className="flex flex-col items-center border-b border-gray-200 py-5 px-4">
        {/* House Logo */}
        <svg width="80" height="60" viewBox="0 0 100 80" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M50 10 L85 40 L80 40 L80 70 L60 70 L60 50 L40 50 L40 70 L20 70 L20 40 L15 40 Z"
            fill="#6b7280"
            stroke="#6b7280"
            strokeWidth="2"
          />
          <circle cx="50" cy="30" r="5" fill="#FFF" />
          <path d="M50 36 L45 45 L55 45 Z" fill="#FFF" />
          <circle cx="50" cy="45" r="6" fill="#9ca3af" />
          <rect x="47" y="50" width="6" height="3" fill="#9ca3af" />
        </svg>
        <div className="text-[11px] text-gray-500 mt-1 font-medium">FlipIQ</div>
        <div className="text-[9px] text-gray-400 mt-0.5">Together, We Flip Smarter</div>
      </div>

      <nav className="flex-1 py-5">
        <div className="px-5 mb-2">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">MAIN</div>
        </div>

        <button
          onClick={() => onViewChange("dashboard")}
          className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-sm transition-colors ${
            currentView === "dashboard" || currentView === "checklist"
              ? "bg-orange-50 text-[#FF6B35] font-semibold"
              : "text-gray-600 hover:bg-gray-50 hover:text-[#FF6B35]"
          }`}
        >
          <span
            className={`text-lg w-5 text-center ${
              currentView === "dashboard" || currentView === "checklist" ? "text-[#FF6B35]" : "text-gray-400"
            }`}
          >
            ▣
          </span>
          Dashboard
        </button>

        <button
          onClick={() => onViewChange("admin")}
          className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-sm transition-colors ${
            currentView === "admin"
              ? "bg-orange-50 text-[#FF6B35] font-semibold"
              : "text-gray-600 hover:bg-gray-50 hover:text-[#FF6B35]"
          }`}
        >
          <span className={`text-lg w-5 text-center ${currentView === "admin" ? "text-[#FF6B35]" : "text-gray-400"}`}>
            ⚙
          </span>
          Admin
        </button>
      </nav>
    </div>
  )
}
