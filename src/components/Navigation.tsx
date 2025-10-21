import React, { useState, useEffect } from "react";
import { User, MapPin, ChevronDown, Bell, Settings, LogOut, Clock, Plane } from "lucide-react";
import { useNavigate } from "react-router-dom";


interface NavigationProps {
  onToggleSidebar: () => void;
  currentTime?: string;
  userRole?: string | null;
  onLogout?: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ 
  onToggleSidebar, 
  currentTime, 
  userRole, 
  onLogout 
}) => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const role = userRole || localStorage.getItem("userRole") || "Admin";

  // Get user data for consistency with sidebar
  const userData = {
    name: localStorage.getItem("userName") || "John Doe",
    email: localStorage.getItem("userEmail") || "john.doe@indigo.com",
    designation: localStorage.getItem("userDesignation") || "Senior Manager"
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as Element).closest('.dropdown-container')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    
    if (onLogout) {
      onLogout();
    } else {
      navigate("/");
    }
    
    setIsDropdownOpen(false);
  };

  // Generate avatar initials
  const getAvatarInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  // Get portal title based on role
  const getPortalTitle = () => {
    switch(role) {
      case 'Admin':
        return 'IndiGo Admin Portal';
      case 'Crew':
        return 'IndiGo Crew Portal';
      case 'Flightops':
        return 'IndiGo FlightOps Portal';
      case 'Leadership':
        return 'IndiGo Leadership Portal';
      default:
        return 'IndiGo Portal';
    }
  };

  return (
    <>
      {/* Main Navigation Bar */}
      <nav className="nav-container">
        <div className="px-4">
          <div className="flex items-center justify-between h-16">
            
            {/* Left: Hamburger + Logo + Title */}
            <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
              {/* Enhanced Hamburger Button */}
              <button 
                onClick={onToggleSidebar}
                className="nav-item flex-shrink-0"
              >
                <div className="space-y-1.5">
                  <div className="w-5 h-0.5 bg-white transition-all duration-300 group-hover:bg-white/90 rounded-full"></div>
                  <div className="w-5 h-0.5 bg-white transition-all duration-300 group-hover:bg-white/90 rounded-full"></div>
                  <div className="w-5 h-0.5 bg-white transition-all duration-300 group-hover:bg-white/90 rounded-full"></div>
                </div>
              </button>

              {/* Logo and Dynamic Title */}
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <div className="avatar-indigo flex">
                  <img src="/images/ifslogo.svg" alt="IFS Logo" className="w-5 h-5 md:w-6 md:h-6 object-contain" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-bold text-white text-xs md:text-sm truncate">{getPortalTitle()}</h1>
                  <p className="text-white/80 text-[10px] md:text-xs truncate">Operations Dashboard</p>
                </div>
              </div>
            </div>
            
            {/* Center: Base & Terminal Info - Hidden on small mobile, visible on tablet+ */}
            <div className="hidden lg:block absolute left-1/2 transform -translate-x-1/2">
              <div className="bg-white/15 backdrop-blur-lg px-6 py-3 rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 hover:bg-white/20 group">
                <div className="flex items-center gap-3">
                  {/* Location Icon with Animation */}
                  <div className="relative">
                    <MapPin className="h-5 w-5 text-white group-hover:text-white/90 transition-colors duration-300" />
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-75"></div>
                  </div>
                  
                  {/* Base and Terminal Info */}
                  <div className="flex items-center gap-4 text-white font-medium">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-white/70 uppercase tracking-wider">Base</span>
                      <div className="h-4 w-px bg-white/40"></div>
                      <span className="text-sm font-bold">DEL</span>
                    </div>
                    
                    <div className="h-6 w-px bg-white/30"></div>
                    
                    <div className="flex items-center gap-2">
                      <Plane className="h-4 w-4 text-white/80" />
                      <span className="text-xs text-white/70 uppercase tracking-wider">Terminal</span>
                      <div className="h-4 w-px bg-white/40"></div>
                      <span className="text-sm font-bold">1</span>
                    </div>
                  </div>
                  
                </div>
              </div>
            </div>

            {/* Right: User Controls */}
            <div className="flex items-center gap-1 md:gap-3 flex-shrink-0">

              {/* Notifications Button */}
              <button className="nav-item relative p-1.5 md:p-2">
                <Bell className="h-4 w-4 text-white" />
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 md:w-3 md:h-3 bg-red-400 rounded-full animate-pulse border border-white"></div>
              </button>

              {/* User Profile Dropdown */}
              <div className="relative dropdown-container">
                <button
                  className="nav-item border border-transparent hover:border-white/30 shadow-lg p-1.5 md:p-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDropdownOpen(!isDropdownOpen);
                  }}
                >
                  {/* User Avatar */}
                  <div className="avatar-indigo w-7 h-7 md:w-8 md:h-8">
                    <span className="text-white font-semibold text-[10px] md:text-xs">
                      {getAvatarInitials(userData.name)}
                    </span>
                  </div>
                  
                  <div className="hidden md:block text-left min-w-0">
                    <div className="font-medium text-sm text-white truncate">{userData.name.split(' ')[0]}</div>
                    <div className="text-xs text-white/80 truncate">{role}</div>
                  </div>
                  
                  <ChevronDown className={`h-3 w-3 md:h-4 md:w-4 text-white/80 transition-transform duration-300 ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`} />
                </button>
                
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 md:w-64 dropdown-glass animate-fade-in-up">
                    
                    {/* Dropdown Header */}
                    <div className="p-3 md:p-4 border-b border-gray-100 bg-indigo-gradient">
                      <div className="flex items-center gap-3">
                        <div className="avatar-indigo avatar-lg">
                          <span className="text-white font-semibold text-sm">
                            {getAvatarInitials(userData.name)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-bold text-sm truncate">{userData.name}</h3>
                          <p className="text-white/80 text-xs truncate">{userData.designation}</p>
                          <p className="text-white/60 text-xs truncate">{userData.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          navigate("/user-profile");
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left text-gray-700 hover:bg-blue-50 hover:text-indigo-primary transition-all duration-200 flex items-center gap-3"
                      >
                        <User className="h-4 w-4" />
                        <span className="text-sm font-medium">User Profile</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          navigate("/settings");
                          setIsDropdownOpen(false);
                        }}
                        className="w-full px-4 py-3 text-left text-gray-700 hover:bg-blue-50 hover:text-indigo-primary transition-all duration-200 flex items-center gap-3"
                      >
                        <Settings className="h-4 w-4" />
                        <span className="text-sm font-medium">Settings</span>
                      </button>
                      
                      <div className="border-t border-gray-100 my-2"></div>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 text-left text-red-600 hover:bg-red-50 transition-all duration-200 flex items-center gap-3"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="text-sm font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Base & Terminal Info Bar - Only visible on mobile/tablet */}
      <div className="lg:hidden bg-indigo-gradient border-b border-blue-800/50">
        <div className="px-4 py-2">
          <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-xl border border-white/20">
            <div className="flex items-center justify-center gap-4 text-white text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-white/80" />
                <span className="text-white/70 uppercase tracking-wide text-xs">Base:</span>
                <span className="font-bold">DEL</span>
              </div>
              
              <div className="h-4 w-px bg-white/30"></div>
              
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-white/80" />
                <span className="text-white/70 uppercase tracking-wide text-xs">Terminal:</span>
                <span className="font-bold">1</span>
              </div>
              
              
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;
