import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  path: string;
}

interface TabNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ isOpen: propIsOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // --- Local state to handle hover + click ---
  const [isOpen, setIsOpen] = useState(propIsOpen);

  useEffect(() => {
    setIsOpen(propIsOpen);
  }, [propIsOpen]);

  // ---- USER DATA ----
  const role = localStorage.getItem("userRole") || "Admin";
  const userData = {
    name: localStorage.getItem("userName") || "John Doe",
    email: localStorage.getItem("userEmail") || "john.doe@indigo.com",
    avatar: localStorage.getItem("userAvatar") || null,
    designation: localStorage.getItem("userDesignation") || "Senior Manager",
  };

  // ---- NAV ITEMS ----
  const allNavItems: NavItem[] = [
    { id: "urti_flightops", label: "URTI Leaves", path: "/flightops/urti_page" },
    { id: "crew_dashboard", label: "Dashboard", path: "/crew/dashboard" },
    { id: "groomingasssessment", label: "Grooming Assessment", path: "/grooming/assessment" },
    { id: "crew_flight_reports", label: "Flight Report", path: "/crew/flightreports" },
    { id: "Vip-Passengers", label: "VIP Passengers", path: "/crew/vip-passengers" },
    { id: "upload-documents", label: "Upload Documents", path: "/crew/upload-documents" },
    { id: "crew_profile", label: "Profile", path: "/crew/profile" },
    { id: "documents_admin", label: "Documents", path: "/admin/documents" },
    { id: "grooming-reports", label: "Grooming Reports", path: "/admin/grooming-reports" },
    { id: "flight-reports", label: "Flight Reports", path: "/admin/flight-reports" },
    { id: "letters", label: "Letters", path: "/admin/letters" },
    { id: "nps", label: "NPS", path: "/admin/nps" },
    { id: "crew-profile", label: "Crew Profile", path: "/admin/crew-profile" },
    { id: "ai-search", label: "AI Search", path: "/admin/ai-search" },
    { id: "rbac", label: "RBAC", path: "/admin/RBAC" },
    { id: "crew-documents", label: "Crew Documents", path: "/admin/crew-documents" },
    { id: "urti_admin", label: "URTI Leaves", path: "/admin/urti_page" },
    { id: "flight-operations", label: "Flight Operations", path: "/flightops/flight-operations" },
  ];

  const getFilteredNavItems = (): NavItem[] => {
    const rolePermissions: Record<string, string[]> = {
      Admin: [
        "documents_admin", "flight-reports", "grooming-reports", "letters",
        "nps", "rbac", "crew-profile", "ai-search", "urti_admin", "crew-documents",
      ],
      Crew: [
        "upload-documents", "crew_dashboard", "groomingasssessment", "Vip-Passengers",
        "crew_profile", "crew_flight_reports",
      ],
      Flightops: ["flight-operations", "urti_flightops"],
      Leadership: ["dashboard"],
    };
    const allowedIds = rolePermissions[role] || [];
    return allNavItems.filter((item) => allowedIds.includes(item.id));
  };

  const navItems = getFilteredNavItems();

  // ✅ Detect clicks outside sidebar to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // ✅ Close sidebar whenever route changes
  useEffect(() => {
    if (isOpen) {
      setIsOpen(false);
      onClose();
    }
  }, [location.pathname]);

  // ✅ Handle navigation
  const handleNavigation = (path: string) => {
    navigate(path);
    setIsOpen(false);
    onClose();
  };

  const handleUserProfile = () => {
    navigate("/user-profile");
    setIsOpen(false);
    onClose();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
    setIsOpen(false);
    onClose();
  };

  const getAvatarInitials = (name: string) =>
    name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <>
      {/* Menu Toggle (hover + click to open) */}
      <div
        className="fixed top-4 left-4 z-50 p-2 bg-gray-100 rounded-lg shadow cursor-pointer hover:bg-indigo-primary transition"
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
      >
        <svg
          className="w-6 h-6 text-indigo-primary"
          fill="none"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </div>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300"
          onClick={() => {
            setIsOpen(false);
            onClose();
          }}
        />
      )}

      {/* Sidebar */}
      <div
        ref={sidebarRef}
        onMouseLeave={() => {
          setIsOpen(false);
          onClose();
        }}
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Navigation Menu */}
        <div className="py-4 overflow-y-auto flex-1 scrollbar-thin">
          <nav className="space-y-1 px-3">
            {navItems.length > 0 ? (
              navItems.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.path)}
                  className={`${
                    location.pathname === item.path
                      ? "btn-sidebar-active"
                      : "btn-sidebar"
                  } animate-fade-in-up`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm transition-all duration-300">
                      {item.label}
                    </span>
                    {location.pathname === item.path && (
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <p className="text-sm text-gray-500 mb-2">No navigation items</p>
                <p className="text-xs text-gray-400">
                  No menu items available for your current role.
                </p>
              </div>
            )}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="border-t border-gray-100 glass flex-shrink-0">
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                {userData.avatar ? (
                  <img
                    src={userData.avatar}
                    alt={userData.name}
                    className="w-10 h-10 rounded-xl border-2 border-gray-200 object-cover transition-all duration-300 hover:border-blue-300"
                  />
                ) : (
                  <div className="avatar-indigo avatar-lg">
                    <span className="text-white font-semibold text-sm">
                      {getAvatarInitials(userData.name)}
                    </span>
                  </div>
                )}
                <div className="status-online"></div>
              </div>
              <div className="flex-1">
                <h3 className="text-gray-900 font-semibold text-sm">
                  {userData.name.split(" ")[0]}
                </h3>
                <p className="text-gray-500 text-xs">{userData.designation}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleUserProfile}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:shadow-md transform hover:scale-105 flex items-center justify-center gap-1"
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:shadow-md transform hover:scale-105 flex items-center justify-center gap-1"
              >
                <LogOut className="w-3 h-3" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TabNavigation;
