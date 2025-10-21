import React from 'react';

interface HeaderProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
  currentTime: Date;
  userRole?: string | null;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onMenuClick, 
  sidebarOpen, 
  currentTime, 
  userRole, 
  onLogout 
}) => {
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  // Dynamic portal title based on user role
  const getPortalTitle = () => {
    if (!userRole) return "IndiGo Portal";
    return `IndiGo ${userRole} Portal`;
  };

  return (
    <div className="bg-white/95 backdrop-blur-xl shadow-lg border-b border-gray-200/50 px-4 py-3 flex justify-between items-center sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Enhanced Hamburger Button */}
        <button 
          onClick={onMenuClick}
          className="p-2 hover:bg-blue-50 rounded-xl transition-all duration-300 transform hover:scale-110 group"
        >
          <div className="space-y-1.5">
            <div className={`w-5 h-0.5 bg-[#000099] transition-all duration-300 group-hover:bg-blue-700 ${
              sidebarOpen ? 'rotate-45 translate-y-2' : ''
            }`}></div>
            <div className={`w-5 h-0.5 bg-[#000099] transition-all duration-300 group-hover:bg-blue-700 ${
              sidebarOpen ? 'opacity-0' : ''
            }`}></div>
            <div className={`w-5 h-0.5 bg-[#000099] transition-all duration-300 group-hover:bg-blue-700 ${
              sidebarOpen ? '-rotate-45 -translate-y-2' : ''
            }`}></div>
          </div>
        </button>

        {/* Logo and Dynamic Title */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-r from-[#000099] to-blue-700 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110">
            <span className="text-white font-bold text-xs">6E</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-900 text-sm">{getPortalTitle()}</h1>
            <p className="text-gray-500 text-xs">Operations Dashboard</p>
          </div>
        </div>
      </div>

      {/* Right Side - Simplified */}
      <div className="flex items-center gap-2">
        {/* Notifications Button */}
        <button className="relative p-2 hover:bg-gray-100 rounded-xl transition-all duration-300 transform hover:scale-110">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM12 19H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V11" />
          </svg>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
        </button>

        
      </div>
    </div>
  );
};

export default Header;
