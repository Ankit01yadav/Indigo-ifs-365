// features/documents_admin/DocumentsAdminPage.tsx
import React, { useState, useEffect } from "react";
import AEPManagement from "../../components/Documents/AEPManagement";
import PVCManagement from "../../components/Documents/PVCManagement";
import PassportManagement from "../../components/Documents/Passport";
import Layout from "../../components/Layout";
import CMC from "../../components/Documents/Cmc";
import Wmed from "../../components/Documents/Wmed";
import CCmedical from "../../components/Documents/CCmedical";
import Norseid from "../../components/Documents/Norsid";
import Companyid from "../../components/Documents/Companyid";
import { FileText } from "lucide-react";

const tabs = [
  { id: "aep", label: "AEP", emoji: "" },
  { id: "pvc", label: "PVC", emoji: "" },
  { id: "passport", label: "Passport", emoji: "" },
  { id: "Crew Member Certificate", label: "CMC", emoji: "" },
  { id: "WLCC medical", label: "WMED", emoji: "" },
  { id: "CC Medical", label: "CMED", emoji: "" },
  { id: "Norse id", label: "NORSID", emoji: "" },
  { id: "Companyid", label: "Company ID", emoji: "💼"}
]

interface RawDocument {
  id: string;
  name: string;
  email: string;
  phone?: string;
  base?: string;
  [key: string]: string | undefined;
}

type GenericDocument = {
  iga: string;
  expiryDate: string;
  daysLeft: number;
  status: string;
  email: string;
  name: string;
  phone: string;
  base: string;
};

const transformDocumentData = (
  rawData: RawDocument[],
  expiryKey: string
): GenericDocument[] => {
  const today = new Date();

  return rawData.map((item) => {
    const expiryDate = new Date(item[expiryKey] || '');
    const daysLeft = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    let status = "Active";
    if (daysLeft <= 90 && daysLeft > 0) status = "Expiring Soon";
    else if (daysLeft <= 0) status = "Expired";

    return {
      iga: item.id || '',
      expiryDate: item[expiryKey] || '',
      daysLeft,
      status,
      email: item.email || '',
      name: item.name || '',
      phone: item.phone || "N/A",
      base: item.base || "N/A"
    };
  });
};

interface ExpiryCounts {
  expiring_within_1_month?: number;
  expiring_within_3_months?: number;
  expiring_within_7_months?: number;
  expired?: number;
  missing?: number;
}

const DocumentsAdminPage = () => {
  const [activeTab, setActiveTab] = useState("aep");
  const [documentData, setDocumentData] = useState<any>({});
  const [expiringCounts, setExpiringCounts] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const getCountsKey = (tabId: string): string => {
    const keyMap: { [key: string]: string } = {
      "aep": "AEP",
      "pvc": "PVC",
      "passport": "PAS",
      "Crew Member Certificate": "CMC",
      "WLCC medical": "WMED",
      "CC Medical": "CMED",
      "Norse id": "NORSID",
      "Companyid": "COMPANYID"
    };
    return keyMap[tabId] || tabId;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!window.IFS_365_API_URL) {
          throw new Error('API URL not configured');
        }

        const [topExpiringRes, expiringCountsRes] = await Promise.all([
          fetch(`${window.IFS_365_API_URL}/top_expiring`),
          fetch(`${window.IFS_365_API_URL}/expiring_counts`),
        ]);

        if (!topExpiringRes.ok || !expiringCountsRes.ok) {
          throw new Error('Failed to fetch data from API');
        }

        const topExpiringData = await topExpiringRes.json();
        const expiringCountsData = await expiringCountsRes.json();

        const transformedData = {
          AEP: transformDocumentData(topExpiringData.AEP || [], "aep_expiry_date"),
          PVC: transformDocumentData(topExpiringData.PVC || [], "pvc_expiry_date"),
          PAS: transformDocumentData(topExpiringData.PAS || [], "passport_expiry_date"),
          CMED: transformDocumentData(topExpiringData.CMED || [], "cmed_expiry_date"),
          CMC: transformDocumentData(topExpiringData.CMC || [], "cmc_expiry_date"),
          WMED: transformDocumentData(topExpiringData.WMED || [], "wmed_expiry_date"),
          NORSID: transformDocumentData(topExpiringData.NORSID || [], "norsid_expiry_date"),
          COMPANYID: transformDocumentData(topExpiringData.ID || [], "id_expiry_date")
        };

        const transformedCounts = {
          AEP: expiringCountsData.AEP || {},
          PVC: expiringCountsData.PVC || {},
          PAS: expiringCountsData.PAS || {},
          CMED: expiringCountsData.CMED || {},
          CMC: expiringCountsData.CMC || {},
          WMED: expiringCountsData.WMED || {},
          NORSID: expiringCountsData.NORSID || {},
          COMPANYID: expiringCountsData.ID || {}
        };

        setDocumentData(transformedData);
        setExpiringCounts(transformedCounts);
      } catch (err) {
        console.error('Error fetching document data:', err);
        setError(err instanceof Error ? err.message : "Failed to fetch document data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-primary/30 border-t-indigo-primary rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-indigo-gradient rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="text-center">
            <p className="text-indigo-primary font-semibold">Loading document data...</p>
            <p className="text-gray-500 text-sm">Please wait while we fetch the latest information</p>
          </div>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="text-center p-8 space-y-6">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.262 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Data</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="btn-indigo px-6 py-2"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Retry
            </button>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case "aep":
        return <AEPManagement data={documentData.AEP || []} counts={expiringCounts.AEP || {}} />;
      case "pvc":
        return <PVCManagement data={documentData.PVC || []} counts={expiringCounts.PVC || {}} />;
      case "passport":
        return <PassportManagement data={documentData.PAS || []} counts={expiringCounts.PAS || {}} />;
      case "Crew Member Certificate":
        return <CMC data={documentData.CMC || []} counts={expiringCounts.CMC || {}} />;
      case "WLCC medical":
        return <Wmed data={documentData.WMED || []} counts={expiringCounts.WMED || {}} />;
      case "CC Medical":
        return <CCmedical data={documentData.CMED || []} counts={expiringCounts.CMED || {}} />;
      case "Norse id":
        return <Norseid data={documentData.NORSID || []} counts={expiringCounts.NORSID || {}} />;
      case "Companyid":
        return <Companyid data={documentData.COMPANYID || []} counts={expiringCounts.COMPANYID || {}} />;
      default:
        return (
          <div className="text-center p-12 space-y-4">
            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Select a Document Type</h3>
              <p className="text-gray-500">Choose a document type from the tabs above to view details</p>
            </div>
          </div>
        );
    }
  };

  return (
  <Layout userRole="Admin" onLogout={handleLogout}>
    <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
      
      {/* Header - Separate Card */}
       <div className="card-glass shadow-indigo border border-indigo-100">
                <div className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 mb-1">
                        Document Adminstration
                      </h1>
                      <p className="text-gray-600">
                        Review and manage all kinds of Crew documents and renewals.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

      {/* Mobile Dropdown */}
      <div className="sm:hidden mb-6">
        <div className="relative">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="w-full appearance-none bg-indigo-gradient text-white pl-4 pr-10 py-3 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-indigo-primary focus:ring-offset-2"
          >
            {tabs.map((tab) => (
              <option key={tab.id} value={tab.id} className="text-gray-900 bg-white">
                {tab.emoji} {tab.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Desktop Document Cards Grid */}
      <div className="hidden sm:grid grid-cols-4 lg: grid-cols-4 lg:grid-cols-8 gap-2 m-5">
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 rounded-2xl text-center transition-all duration-300 transform hover:scale-105 shadow-lg border-2 ${
                  isActive
                    ? "bg-indigo-gradient text-white border-indigo-primary shadow-xl"
                    : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                    
                }`}
              style={{
                animation: `fadeInUp 0.5s ease-out ${index * 50}ms both`
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <span className={`text-lg font-bold ${isActive ? "text-white" : "text-gray-900"}`}>
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="card-glass">
        {renderContent()}
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(20px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
      `}</style>
    </div>
  </Layout>
);

};

export default DocumentsAdminPage;
