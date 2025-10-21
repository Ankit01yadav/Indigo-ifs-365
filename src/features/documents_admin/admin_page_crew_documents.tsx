import React, { useState } from "react";
import { 
  FileText, Search, AlertTriangle, CheckCircle, Clock, 
  X, Download, Eye, User, Calendar, Users, Info,
  Sparkles, Brain
} from "lucide-react";
import Layout from "../../components/Layout";

// Approval requirements for each type
const approvalConditions: Record<string, string> = {
  "LATEST PASSPORT": "Ensure both front and back are uploaded in PDF format and passport is valid for at least 6 months.",
  "CREW ID CARD": "Front and back must be clearly visible in PDF format. Must match crew details.",
  "TRANSFER LETTER": "Only applicable if crew has changed base or department. Must be signed by HR.",
  "INITIAL CREW CONTRACT": "Must be signed and dated. Verify joining date and role.",
  "RENEWAL CREW CONTRACT": "Check for updated terms and renewal period. Must be signed.",
  "PROMOTION LETTER": "Applicable only if crew has been promoted. Must be signed by authorized personnel.",
  "PHOTOGRAPH PASSPORT SIZE": "Should be clear with white or blue background. No shadows or filters.",
  "EDUCATION CERTIFICATE": "Verify certificates from 10th to Graduation. Must be legible and authentic.",
  "AAHAR CARD": "Ensure full name and address are visible. Must be in PDF format.",
  "PAN CARD": "Verify PAN number and name. Must be clear and match crew records.",
};

const documentTypes = Object.keys(approvalConditions);
const samplePdf = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

type DocumentStatus = "Pending" | "Approved" | "Rejected";
interface CrewDocument {
  id: number;
  crewName: string;
  documentType: string;
  status: DocumentStatus;
  uploadDate: string;
  pdfUrl?: string;
  name?: string;
  passportNumber?: string;
  expiryDate?: string;
  department?: string;
}

// Sample mock data
const mockData: CrewDocument[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  crewName: `Crew Member ${i % 5 + 1}`,
  documentType: documentTypes[i % documentTypes.length],
  status: "Pending",
  uploadDate: `2025-09-${(i % 30) + 1}`,
  pdfUrl: samplePdf,
  name: `Crew Member ${i % 5 + 1}`,
  passportNumber: `A1234${i}`,
  expiryDate: `202${(i % 5) + 6}-12-31`,
  department: ["Deck", "Engine", "Catering", "Hotel", "Medical"][i % 5],
}));

const CrewDocuments: React.FC = () => {
  const [expandedCrew, setExpandedCrew] = useState<string | null>(null);
  const [approvedDocs, setApprovedDocs] = useState<number[]>([]);
  const [rejectedDocs, setRejectedDocs] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState<string>(samplePdf);
  const [extractedData, setExtractedData] = useState<Partial<CrewDocument>>({});
  const [comment, setComment] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const [infoDocType, setInfoDocType] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Calculate pending docs per crew
  const pendingDocsPerCrew = mockData.reduce<Record<string, CrewDocument[]>>((acc, doc) => {
    if (!approvedDocs.includes(doc.id) && !rejectedDocs.includes(doc.id)) {
      acc[doc.crewName] = acc[doc.crewName] || [];
      acc[doc.crewName].push(doc);
    }
    return acc;
  }, {});

  // Crew lists
  const crewList = Array.from(new Set(mockData.map((doc) => doc.crewName)));
  const approvedCrews = crewList.filter((crewName) => {
    const crewDocs = mockData.filter((doc) => doc.crewName === crewName);
    return crewDocs.length > 0 && crewDocs.every((doc) => approvedDocs.includes(doc.id));
  });
  const filteredPendingCrewList = Object.keys(pendingDocsPerCrew)
    .filter((name) => name.toLowerCase().includes(searchTerm.toLowerCase()));

  function handleApprove() {
    if (selectedDocId !== null) {
      setApprovedDocs((prev) => [...prev, selectedDocId]);
      setComment("");
    }
  }

  function handleReject() {
    if (selectedDocId !== null) {
      setRejectedDocs((prev) => [...prev, selectedDocId]);
      setComment("");
    }
  }

  return (
    <Layout userRole="Admin" onLogout={handleLogout}>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">
                  Crew Document Management
                </h1>
                <p className="text-gray-600">
                  Review and manage crew document submissions
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Card */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in-up">
          <div className="card-glass shadow-md border border-yellow-200">
            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-yellow-700 font-semibold text-sm">Pending Documents</p>
                  <p className="text-2xl font-bold text-yellow-800">{filteredPendingCrewList.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-glass shadow-md border border-green-200">
            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-green-700 font-semibold text-sm">Approved Crew</p>
                  <p className="text-2xl font-bold text-green-800">{approvedCrews.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-glass shadow-md border border-blue-200">
            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-blue-700 font-semibold text-sm">Total Crew</p>
                  <p className="text-2xl font-bold text-blue-800">{crewList.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-glass shadow-md border border-purple-200">
            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-purple-700 font-semibold text-sm">Total Documents</p>
                  <p className="text-2xl font-bold text-purple-800">{mockData.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Search Bar */}
        <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up" style={{animationDelay: '200ms'}}>
          <div className="p-4">
            <div className="relative w-full">
              <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
                <div className="relative bg-white rounded-full">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <Brain className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search crew members or ask AI about document status..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-24 py-4 text-sm bg-transparent rounded-full focus:outline-none"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => console.log("AI Search clicked with:", searchTerm)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-indigo-gradient text-white rounded-full font-semibold hover:shadow-indigo transform hover:scale-105 transition-all duration-300 flex items-center gap-1"
                    >
                      <Sparkles className="w-4 h-4" />
                      Ask
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Document Table */}
        <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up" style={{animationDelay: '400ms'}}>
          <div className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-primary" />
              Document Review Queue
            </h3>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="bg-indigo-gradient text-white">
                    {["Crew Name", "Upload Date", "Documents", "Status"].map((header) => (
                      <th key={header} className="px-4 py-3 text-left font-semibold text-sm">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPendingCrewList.map((crewName, index) => {
                    const docs = pendingDocsPerCrew[crewName];
                    const allApproved = !docs || docs.length === 0;
                    if (!docs || docs.length === 0) return null;

                    return (
                      <React.Fragment key={crewName}>
                        <tr className={`bg-white hover:bg-gray-50 transition-colors duration-200 animate-stagger-${index + 1}`}>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">{crewName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4" />
                              {docs[0]?.uploadDate || "-"}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => setExpandedCrew(expandedCrew === crewName ? null : crewName)}
                                className="flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors duration-200 text-sm font-medium"
                              >
                                <FileText className="w-4 h-4" />
                                {docs.length} Document{docs.length !== 1 ? "s" : ""}
                              </button>
                              {!allApproved && (
                                <div className="relative group">
                                  <AlertTriangle className="w-5 h-5 text-red-500 cursor-pointer" />
                                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs rounded-lg px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
                                    Needs approval
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {allApproved ? (
                              <span className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium w-fit">
                                <CheckCircle className="w-4 h-4" />
                                Approved
                              </span>
                            ) : (
                              <span className="flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium w-fit">
                                <Clock className="w-4 h-4" />
                                Pending
                              </span>
                            )}
                          </td>
                        </tr>
                        {expandedCrew === crewName && (
                          <tr>
                            <td colSpan={4} className="bg-indigo-50 border-t border-b border-indigo-100">
                              <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                  {docs.map((doc, docIndex) => (
                                    <div
                                      key={doc.id}
                                      className={`cursor-pointer p-4 rounded-xl border-2 border-gray-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all duration-300 animate-stagger-${docIndex + 1}`}
                                      onClick={() => {
                                        setSelectedPdfUrl(doc.pdfUrl || samplePdf);
                                        setExtractedData(doc);
                                        setSelectedDocId(doc.id);
                                        setShowPreview(true);
                                      }}
                                    >
                                      <div className="text-center">
                                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                          <FileText className="w-6 h-6 text-red-600" />
                                        </div>
                                        <h4 className="font-medium text-gray-900 text-sm mb-2">{doc.documentType}</h4>
                                        <div className="flex items-center justify-center gap-1 text-red-600 text-xs font-semibold animate-pulse">
                                          <AlertTriangle className="w-3 h-3" />
                                          Take Action
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Document Preview Modal */}
        {showPreview && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-modal-backdrop">
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-7xl h-[90vh] flex overflow-hidden animate-fade-in-scale">
              {/* Close Button */}
              <button
                onClick={() => setShowPreview(false)}
                className="absolute top-4 right-4 z-10 w-8 h-8 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center transition-colors duration-200"
                title="Close"
              >
                <X className="w-5 h-5 text-red-600" />
              </button>

              {/* PDF Preview */}
              <div className="w-1/2 bg-gray-100 p-6 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-xl shadow-inner overflow-hidden">
                  <iframe
                    src={selectedPdfUrl}
                    title="PDF Preview"
                    className="w-full h-full border-0"
                  />
                </div>
              </div>

              {/* Document Details and Actions */}
              <div className="w-1/2 p-6 flex flex-col">
                <div className="flex-1">
                  {/* Document Header */}
                  <div className="mb-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Document Review</h3>
                    <p className="text-gray-600 text-sm">Review the document and take appropriate action</p>
                  </div>

                  {/* Extracted Data */}
                  <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-4 mb-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-indigo-900 mb-3 flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Extracted Information
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">Type:</span>
                            <span className="text-gray-900">{extractedData.documentType}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">Name:</span>
                            <span className="text-gray-900">{extractedData.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">Passport No.:</span>
                            <span className="text-gray-900">{extractedData.passportNumber || "-"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">Expiry Date:</span>
                            <span className="text-gray-900">{extractedData.expiryDate || "-"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-700">Department:</span>
                            <span className="text-gray-900">{extractedData.department || "-"}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        className="p-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 rounded-lg transition-colors duration-200"
                        onClick={() => {
                          setInfoDocType(extractedData.documentType || "");
                          setShowInfo(true);
                        }}
                        title="Show Approval Instructions"
                      >
                        <Info className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Comment Section */}
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Comments (Optional)
                    </label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl p-4 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Add your review comments here..."
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      handleApprove();
                      setShowPreview(false);
                    }}
                    className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all duration-300 hover:shadow-lg transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      handleReject();
                      setShowPreview(false);
                    }}
                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-all duration-300 hover:shadow-lg transform hover:scale-105 flex items-center justify-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Modal */}
        {showInfo && infoDocType && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-modal-backdrop">
            <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl animate-fade-in-scale">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Info className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-indigo-900">
                  Approval Guidelines
                </h3>
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed">
                {approvalConditions[infoDocType] || "No specific instructions for this document."}
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowInfo(false)}
                  className="px-6 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors duration-200"
                >
                  Got it
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CrewDocuments;
