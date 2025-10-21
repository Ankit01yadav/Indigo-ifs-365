import React, { useEffect, useState } from "react";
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

const TabNavigation: React.FC<TabNavigationProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("userRole") || "Admin";

  // Mock user data - replace with actual user data from your auth context
  const userData = {
    name: localStorage.getItem("userName") || "John Doe",
    email: localStorage.getItem("userEmail") || "john.doe@indigo.com",
    avatar: localStorage.getItem("userAvatar") || null,
    designation: localStorage.getItem("userDesignation") || "Senior Manager"
  };

  const allNavItems: NavItem[] = [
    // { id: "crew-management", label: "Crew Management", path: "/crew-management" },
    // { id: "documents", label: "Documents", path: "/documents" },
    // { id: "grooming", label: "Grooming Reports", path: "/grooming" },
    // { id: "flight-reports", label: "Flight Reports", path: "/flight-reports" },
    // { id: "Letters", label: "Letters", path: "/letters" },
    // { id: "NPS", label: "NPS", path: "/nps" },
    // { id: "flight-operations", label: "Flight Operations", path: "/flight-operations" },
    // { id: "sales-report", label: "Sales Report", path: "/sales-reporting" },
     { id: "groomingasssessment", label: "Grooming Assessment", path: "/grooming/assessment" },
     { id: "crew_dashboard", label: "Dashboard", path: "/crew/dashboard" },
     { id: "crew_profile", label: "Profile", path: "/crew/profile" },
    // { id: "flightreportassistant", label: "Flight Report Assistant", path: "/flight-report/assistant" },
     { id: "Vip-Passengers", label: "VIP Passengers", path: "/crew/vip-passengers" },
    // { id: "Crew-profile", label: "Crew Profile", path: "/crew-profile" },
    // { id: "AISearch", label: "AI Search", path: "/AISearch" },
    // { id: "Upload-Documents", label: "Upload Documents", path: "/upload-documents" },
    // { id: "Crew-Documents", label: "Crew Documents", path: "/crew-documents" },
    // { id: "notifications", label: "Notifications", path: "/notifications" },
    // { id: "circular-upload", label: "Circular Upload", path: "/circular-upload" },
    // { id: "URTI Leaves", label: "URTI Leaves", path: "/leaves/assesment" },
    // { id: "URTI Leaves1", label: "URTI Leaves", path: "/leaves1/assistant" }
    { id: "documents_admin", label: "documents admin", path: "/admin/documents" }
  ];

  const getFilteredNavItems = (): NavItem[] => {
    const rolePermissions: Record<string, string[]> = {
      Admin: [
        "documents", "flight-reports", "grooming", "Letters", "NPS", 
        "sales-report", "Crew-profile", "AISearch", "URTI Leaves", "Crew-Documents","documents_admin"
      ],
      Crew: [
        "groomingasssessment", "flightreportassistant", "top10cdp", "Upload-Documents", "Vip-Passengers", "crew_dashboard", "crew_profile"
      ],
      Flightops: ["flight-operations", "URTI Leaves1"],
      Leadership: ["dashboard"]
    };

    const allowedIds = rolePermissions[role] || [];
    return allNavItems.filter(item => allowedIds.includes(item.id));
  };

  const navItems = getFilteredNavItems();

  // ✅ This is the key fix - navigation WITHOUT closing sidebar
  const handleNavigation = (path: string) => {
    navigate(path);
    // ❌ DO NOT call onClose() here - this keeps sidebar open
    // onClose(); // <-- This line was causing the issue
  };

  // Handle user profile navigation - also should not close sidebar
  const handleUserProfile = () => {
    navigate('/user-profile');
    // ❌ DO NOT call onClose() here either
    // onClose(); // <-- This was also causing premature closure
  };

  // Handle logout - this should close sidebar
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    onClose(); // Only close on logout
  };

  // Generate avatar initials
  const getAvatarInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="overlay-dark"
          onClick={onClose} // ✅ Overlay click closes sidebar
        />
      )}

      {/* Sidebar - Fixed positioning like reference code */}
      <div className={`fixed top-16 left-0 h-[calc(100vh-64px)] w-64 bg-white/95 backdrop-blur-xl z-50 transform transition-all duration-500 ease-out ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      } border-r border-gray-200/50 flex flex-col`}>
        
        {/* Sidebar Header - Similar to reference code */}
        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-[#000099] to-blue-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/30 transition-all duration-300 hover:bg-white/30">
                <span className="text-white font-bold text-xs">6E</span>
              </div>
              <div>
                <h2 className="text-white font-bold text-sm">IndiGo Portal</h2>
                <p className="text-white/80 text-xs">Operations Center</p>
              </div>
            </div>
            <button 
              onClick={onClose} // ✅ Header close button
              className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-all duration-300 transform hover:scale-110"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Role Badge */}
        {role && (
          <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
              ${role === 'Admin' ? 'bg-red-100 text-red-800' : ''}
              ${role === 'Leadership' ? 'bg-purple-100 text-purple-800' : ''}
              ${role === 'Flightops' ? 'bg-green-100 text-green-800' : ''}
              ${role === 'Crew' ? 'bg-blue-100 text-blue-800' : ''}
            `}>
              {role} Access
            </span>
          </div>
        )}

        {/* Navigation Menu */}
        <div className="py-4 overflow-y-auto flex-1">
          <nav className="space-y-1 px-3">
            {navItems.length > 0 ? (
              navItems.map((item, idx) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.path)} // ✅ No onClose() called
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 transform hover:scale-105 group ${
                    location.pathname === item.path
                      ? "bg-gradient-to-r from-[#000099] to-blue-700 text-white shadow-lg"
                      : "text-gray-600 hover:bg-blue-50 hover:text-[#000099]"
                  }`}
                  style={{
                    animation: `fadeInUp 0.5s ease-out ${idx * 50}ms both`
                  }}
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
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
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

        {/* Sidebar Footer - Like reference code */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white/90 backdrop-blur-sm">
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
                <h3 className="text-gray-900 font-semibold text-sm">{userData.name.split(' ')[0]}</h3>
                <p className="text-gray-500 text-xs">{userData.designation}</p>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2">
              <button
                onClick={handleUserProfile} // ✅ No onClose() called
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:shadow-md transform hover:scale-105 flex items-center justify-center gap-1"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Profile
              </button>
              <button
                onClick={handleLogout} // ✅ Only logout closes sidebar
                className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 hover:shadow-md transform hover:scale-105 flex items-center justify-center gap-1"
              >
                <LogOut className="w-3 h-3" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* CSS for animations */}
        <style>{`
          @keyframes fadeInUp {
            from { 
              opacity: 0; 
              transform: translateY(10px); 
            }
            to { 
              opacity: 1; 
              transform: translateY(0); 
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default TabNavigation;
