// DashboardLayout.tsx
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import DashboardHeader from './Dashboardheader';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header stays at the top */}
      <DashboardHeader 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
      />

      <div className="flex flex-1 pt-16 h-full">
        <main
          className={`flex-1 min-w-0 overflow-y-auto overflow-x-hidden transition-all duration-300 ${
            sidebarOpen ? "lg:ml-64" : "ml-0"
          }`}
        >
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}