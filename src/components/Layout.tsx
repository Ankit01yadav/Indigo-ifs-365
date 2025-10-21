import React, { useState, useEffect } from "react";
import Navigation from "../components/Navigation";
import TabNavigation from "../components/TabNavigation";
import { useTimer } from "../hooks/useTimer";

interface LayoutProps {
  children: React.ReactNode;
  userRole?: string | null;
  onLogout?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, userRole, onLogout }) => {
  // ✅ Initialize sidebar state from localStorage with proper fallback
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    // Check if we're in browser environment
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebarOpen');
      return saved !== null ? JSON.parse(saved) : false;
    }
    return false;
  });

  const currentTime = useTimer();

  // ✅ Persist sidebar state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebarOpen', JSON.stringify(isSidebarOpen));
    }
  }, [isSidebarOpen]);

  const toggleSidebar = () => {
    // ✅ Explicitly type the prev parameter as boolean
    setIsSidebarOpen((prev: boolean) => !prev);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleLogout = () => {
    // Clear sidebar state on logout
    localStorage.removeItem('sidebarOpen');
    localStorage.removeItem("selectedAirport");
    localStorage.removeItem("selectedTerminal");
    
    if (onLogout) {
      onLogout();
    }
    
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userDesignation");
    localStorage.removeItem("userAvatar");
    
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation 
        onToggleSidebar={toggleSidebar}
        currentTime={currentTime.toLocaleTimeString()}
        userRole={userRole || localStorage.getItem("userRole")}
        onLogout={handleLogout}
      />

      <div className="flex flex-1 relative">
        <TabNavigation 
          isOpen={isSidebarOpen} 
          onClose={closeSidebar}
        />

        <main 
          className="flex-1 px-4 py-6 transition-all duration-300 ease-in-out overflow-auto"
          style={{
            marginTop: '0px',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
