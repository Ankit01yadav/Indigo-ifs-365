import { useState } from 'react';
import { Plus, Shield, Save, X, Settings, Users, Lock } from 'lucide-react';
import Layout from "../../components/Layout";

const RbacComponent = () => {
  const [permissions, setPermissions] = useState<{[key: string]: {[key: string]: boolean}}>({});
  
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const columnHeaders = [
    { key: "admin", label: "Admin", color: "bg-red-100 text-red-800" },
    { key: "crew", label: "Crew", color: "bg-blue-100 text-blue-800" },
    { key: "planning", label: "Planning Team", color: "bg-green-100 text-green-800" },
    { key: "safety", label: "Safety Team", color: "bg-orange-100 text-orange-800" },
    { key: "leadership", label: "Leadership", color: "bg-purple-100 text-purple-800" },
    { key: "base", label: "Base", color: "bg-gray-100 text-gray-800" }
  ];

  const rowLabels = [
    { key: "grooming_assistant", label: "Grooming Assistant", category: "Grooming" },
    { key: "grooming_analytics", label: "Grooming Analytics", category: "Grooming" },
    { key: "fr_assistant", label: "FR Assistant", category: "Flight Reports" },
    { key: "fr_analytics", label: "FR Analytics", category: "Flight Reports" },
    { key: "my_documents", label: "My Documents", category: "Documents" },
    { key: "document_expiry", label: "Document Expiry Management", category: "Documents" },
    { key: "crew_documents", label: "Crew Documents Management", category: "Documents" },
    { key: "urti_add", label: "URTI Leaves Add", category: "Leaves" },
    { key: "urti_approver", label: "URTI Leaves Approver", category: "Leaves" }
  ];

  const handlePermissionChange = (rowKey: string, colKey: string, checked: boolean) => {
    setPermissions(prev => ({
      ...prev,
      [rowKey]: {
        ...prev[rowKey],
        [colKey]: checked
      }
    }));
  };

  const isChecked = (rowKey: string, colKey: string) => {
    return permissions[rowKey]?.[colKey] || false;
  };

  const handleSubmit = () => {
    console.log("Permissions:", permissions);
    alert("Permissions updated successfully!");
  };

  const handleCancel = () => {
    setPermissions({});
  };

  // Group rows by category
  const groupedRows = rowLabels.reduce((acc, row) => {
    if (!acc[row.category]) {
      acc[row.category] = [];
    }
    acc[row.category].push(row);
    return acc;
  }, {} as {[key: string]: typeof rowLabels});

  return (
    <Layout userRole="Admin" onLogout={handleLogout}>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Role-Based Access Control
                </h1>
                <p className="text-gray-600">
                  Manage permissions and access control for different user roles
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RBAC Table */}
        <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Settings className="w-5 h-5 text-indigo-primary" />
              <h3 className="text-lg font-semibold text-gray-900">Permission Matrix</h3>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-full">
                {/* Table Header */}
                <div className="grid grid-cols-7 gap-2 mb-4">
                  <div className="p-4 bg-indigo-gradient text-white rounded-xl font-semibold text-sm">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      Module/Role
                    </div>
                  </div>
                  {columnHeaders.map((header, index) => (
                    <div key={index} className="p-4 bg-indigo-gradient text-white rounded-xl text-center">
                      <div className="font-semibold text-sm mb-1">{header.label}</div>
                      <div className="flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Table Body - Grouped by Category */}
                <div className="space-y-4">
                  {Object.entries(groupedRows).map(([category, rows]) => (
                    <div key={category} className="space-y-2">
                      {/* Category Header */}
                      <div className="px-4 py-2 bg-gray-100 rounded-lg">
                        <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <div className="w-2 h-2 bg-indigo-primary rounded-full"></div>
                          {category}
                        </h4>
                      </div>

                      {/* Category Rows */}
                      {rows.map((row, rowIndex) => (
                        <div key={row.key} className={`grid grid-cols-7 gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200 animate-stagger-${rowIndex + 1}`}>
                          <div className="p-3 bg-white border border-gray-200 rounded-lg">
                            <span className="font-medium text-gray-900 text-sm">{row.label}</span>
                          </div>
                          {columnHeaders.map((col, colIndex) => (
                            <div key={col.key} className="p-3 bg-white border border-gray-200 rounded-lg flex items-center justify-center">
                              <label className="flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={isChecked(row.key, col.key)}
                                  onChange={(e) => handlePermissionChange(row.key, col.key, e.target.checked)}
                                  className="sr-only"
                                />
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 ${
                                  isChecked(row.key, col.key) 
                                    ? 'bg-indigo-primary border-indigo-primary' 
                                    : 'border-gray-300 hover:border-indigo-400'
                                }`}>
                                  {isChecked(row.key, col.key) && (
                                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                  )}
                                </div>
                              </label>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up" style={{animationDelay: '200ms'}}>
          <div className="p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="text-sm text-gray-600">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Changes will be applied immediately after submission</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span>Users may need to log out and log back in for changes to take effect</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={handleCancel}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300 flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
                <button 
                  onClick={handleSubmit}
                  className="btn-indigo flex items-center gap-2 hover:shadow-indigo transform hover:scale-105 transition-all duration-300"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Permission Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up" style={{animationDelay: '400ms'}}>
          {/* Role Summary */}
          <div className="card-glass shadow-md border border-blue-200">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Role Summary
              </h3>
              <div className="space-y-3">
                {columnHeaders.map((role) => {
                  const permissionCount = Object.values(permissions).filter(
                    rolePerms => rolePerms[role.key]
                  ).length;
                  
                  return (
                    <div key={role.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${role.color}`}>
                          {role.label}
                        </div>
                      </div>
                      <div className="text-sm font-semibold text-gray-700">
                        {permissionCount} permissions
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Module Summary */}
          <div className="card-glass shadow-md border border-green-200">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-green-600" />
                Module Summary
              </h3>
              <div className="space-y-3">
                {Object.entries(groupedRows).map(([category, rows]) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-indigo-primary rounded-full"></div>
                      <span className="font-medium text-gray-900">{category}</span>
                    </div>
                    <div className="text-sm font-semibold text-gray-700">
                      {rows.length} modules
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default RbacComponent;
