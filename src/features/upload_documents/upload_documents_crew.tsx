import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";

// ✅ Define your steps (used by the progress UI)
const steps = [
  "Uploading document",
  "Extracting data",
  "Parsing fields", 
  "Validating",
  "Complete",
];

// ✅ Map API keys to labels for clean display
const LABELS: { [key: string]: string } = {
  passport_number: "Passport No.",
  surname: "Surname",
  given_names: "Given Names",
  nationality: "Nationality",
  place_of_birth: "Place of Birth",
  sex: "Sex",
  spouse_name: "Spouse Name",
  documentId: "Document ID",
  expiryDate: "Expiry Date",
};

const EXTRACT_ENDPOINT = "https://6e-ifs-365-dev.goindigo.in/api/extract";

const UploadDocuments = () => {
  // ======= State =======
  const [selectedDoc, setSelectedDoc] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(false);
  const [isPdf, setIsPdf] = useState<boolean>(false);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<string>(steps[0]);

  const [extractedData, setExtractedData] = useState<any>(null);
  const [extractError, setExtractError] = useState<string | null>(null);

  const [uploadHistory, setUploadHistory] = useState<any[]>([]);

  const documentTypes = [
    "Passport",
    "Visa", 
    "PAN",
    "Aadhaar",
    "EASA",
    "Crew Medical Doc",
    "Initial Medical Doc"
  ];

  // ======= File preview URL =======
  useEffect(() => {
    if (!file) {
      setFileUrl(null);
      setLoadingPdf(false);
      setIsPdf(false);
      return;
    }
    const url = URL.createObjectURL(file);
    setFileUrl(url);

    const type = (file.type || "").toLowerCase();
    const name = (file.name || "").toLowerCase();
    const looksPdf = type === "application/pdf" || type.includes("pdf") || name.endsWith(".pdf");

    setIsPdf(looksPdf);
    setLoadingPdf(file.type?.includes("pdf"));
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // ======= Progress driver (smooth progress up to ~80%) =======
  const runProgress = () => {
    setProgress(0);
    setCurrentStep(steps[0]);
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      const pct = Math.min(80, i * 10);
      setProgress(pct);
      const idx = Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length));
      setCurrentStep(steps[idx]);
    }, 600);
    return interval;
  };
  
  const DOC_TYPE_MAP = {
    passport: "passport",
    pan: "pan",
    aadhaar: "aadhaar",
    EASA: "EASA",
    online_crew_doc: "crew_medical_doc",
    initial_medical_doc: "initial_medical_doc"
  };

  const getApiDocType = (selectedDoc: string) => {
    if (!selectedDoc) return null;
    const key = selectedDoc.trim().toLowerCase();
    return DOC_TYPE_MAP[key as keyof typeof DOC_TYPE_MAP] || key;
  };

  // ======= Your API call (multipart/form-data) =======
  const extractDataFromDocument = async (file: File) => {
    if (!file) throw new Error("No file provided");
    if (!selectedDoc) throw new Error("Please choose a document type");

    const formData = new FormData();
    formData.append("file", file);

    const apiDocType = getApiDocType(selectedDoc);
    if (apiDocType) {
      formData.append("doc_type", apiDocType);
    } else {
      console.warn("Unknown doc_type from selection:", selectedDoc);
    }

    try {
      const response = await fetch(EXTRACT_ENDPOINT, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error(`Extraction failed (${response.status})`);

      const result = await response.json();
      if (result.status !== "success") {
        throw new Error(result.message || "Extraction failed");
      }

      setExtractedData(result.data);
      setExtractError(null);

      const newEntry = {
        documentName: selectedDoc,
        documentId: result.data?.passport_number || result.data?.documentId || `DOC-${Date.now()}`,
        uploadDate: new Date().toLocaleDateString(),
        expiryDate: result.data?.expiryDate || "—",
        verificationStatus: "Pending Admin Approval",
      };

      return result.data;
    } catch (err: any) {
      setExtractedData(null);
      setExtractError(err.message || "Extraction failed");
      throw err;
    }
  };

  // ======= Handle Upload (click) =======
  const handleUpload = async () => {
    if (!selectedDoc || !file) {
      alert("Please select a document type and upload a file.");
      return;
    }

    setShowModal(true);
    setIsVerifying(true);
    setExtractedData(null);
    setExtractError(null);

    const timer = runProgress();

    try {
      await extractDataFromDocument(file);
      setProgress(100);
      setCurrentStep(steps[steps.length - 1]);
    } catch (_) {
      // error already set in extractDataFromDocument
    } finally {
      clearInterval(timer);
      setIsVerifying(false);
    }
  };

  // ======= Optional: Verify again =======
  const handleVerifyAgain = async () => {
    if (!file) return;
    setIsVerifying(true);
    const timer = runProgress();
    try {
      await extractDataFromDocument(file);
      setProgress(100);
      setCurrentStep(steps[steps.length - 1]);
    } catch (_) {
    } finally {
      clearInterval(timer);
      setIsVerifying(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Helper to print fields (handles "null" strings gracefully)
  const printValue = (val: any) => {
    if (val === null || val === undefined) return "—";
    if (String(val).toLowerCase() === "null") return "—";
    return String(val);
  };

  return (
    <Layout userRole="Admin" onLogout={handleLogout}>
      <div className="space-y-4">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                <span className="text-white font-bold text-lg">📄</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                  Upload Documents
                </h1>
                <p className="text-sm text-gray-600">
                  Upload and verify documents with AI-powered extraction
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="card-glass shadow-md border border-gray-200">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-primary rounded-full"></span>
              Document Upload
            </h2>
            
            <div className="flex flex-col lg:flex-row items-end gap-3">
              {/* Document Type Selector */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Type
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm transition-all duration-300"
                  value={selectedDoc}
                  onChange={(e) => setSelectedDoc(e.target.value)}
                >
                  <option value="">Choose document type</option>
                  {documentTypes.map((doc, idx) => (
                    <option key={idx} value={doc}>
                      {doc}
                    </option>
                  ))}
                </select>
              </div>

              {/* File Input */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select File
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-all duration-300"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              {/* Upload Button */}
              <button
                className={`px-6 py-2 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center gap-2 ${
                  isVerifying
                    ? "bg-gray-400 cursor-not-allowed text-white"
                    : "bg-indigo-gradient text-white hover:shadow-indigo transform hover:scale-105"
                }`}
                disabled={isVerifying}
                onClick={handleUpload}
              >
                {isVerifying ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Verifying...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Upload Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Upload History */}
        <div className="card-glass shadow-md border border-gray-200">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-2 h-2  rounded-full"></span>
              Upload History
            </h2>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="bg-indigo-gradient text-white">
                    {["Document Name", "Document-ID", "Upload Date", "Status"].map((header) => (
                      <th key={header} className="px-4 py-3 text-left font-semibold text-sm">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {uploadHistory.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500 text-sm">
                        No documents uploaded yet
                      </td>
                    </tr>
                  ) : (
                    uploadHistory.map((entry, idx) => (
                      <tr key={idx} className="bg-white hover:bg-gray-50 transition-colors duration-200">
                        <td className="px-4 py-3 text-sm border-b border-gray-100">{entry.documentName}</td>
                        <td className="px-4 py-3 text-sm border-b border-gray-100 font-mono">{entry.documentId}</td>
                        <td className="px-4 py-3 text-sm border-b border-gray-100">{entry.uploadDate}</td>
                        <td className={`px-4 py-3 text-sm border-b border-gray-100 font-medium ${
                          entry.status === "Verified" ? "text-green-600" : "text-yellow-600"
                        }`}>
                          {entry.status}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-modal-backdrop">
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden animate-fade-in-scale">
            {/* Modal Header */}
            <div className="bg-indigo-gradient p-4 text-white relative">
              <button
                onClick={() => {
                  setShowModal(false);
                  setIsVerifying(false);
                }}
                className="absolute top-3 right-3 text-white hover:text-gray-200 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 transition-all duration-300 flex items-center justify-center"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold">Document Verification</h3>
                  <p className="text-white/80 text-sm">AI-powered document analysis</p>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex flex-col lg:flex-row h-[calc(90vh-120px)]">
              {/* Document Preview */}
              <div className="lg:w-1/2 p-4 bg-gray-50 border-r border-gray-200">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  Document Preview
                </h4>
                
                <div className="relative h-full bg-white rounded-xl border border-gray-200 overflow-hidden">
                  {fileUrl && isPdf ? (
                    <iframe
                      src={fileUrl}
                      title="PDF Preview"
                      className="w-full h-full"
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-3">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm">
                        {file ? "Unable to preview this file type" : "No file selected"}
                      </span>
                      {fileUrl && (
                        <div className="flex gap-3">
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-600 underline text-sm hover:text-indigo-800"
                          >
                            Open in new tab
                          </a>
                          <a
                            href={fileUrl}
                            download={file?.name || "document.pdf"}
                            className="text-indigo-600 underline text-sm hover:text-indigo-800"
                          >
                            Download
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Processing Overlay */}
                  {isVerifying && (
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-12 h-12 grid grid-cols-3 gap-1 mx-auto mb-4">
                          {[...Array(9)].map((_, i) => (
                            <div
                              key={i}
                              className="bg-indigo-600 w-3 h-3 rounded-sm animate-pulse"
                              style={{ animationDelay: `${i * 0.1}s` }}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-gray-600">Processing document...</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* AI Verification Panel */}
              <div className="lg:w-1/2 p-4 flex flex-col">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  AI Verification Results
                </h4>

                <div className="flex-1 bg-white rounded-xl border border-gray-200 p-4 overflow-y-auto scrollbar-thin">
                  {isVerifying ? (
                    <div className="space-y-4">
                      {/* Progress Steps */}
                      <div className="space-y-3">
                        {steps.map((step, index) => {
                          const stepProgress = (index + 1) * (100 / steps.length);
                          const isCompleted = progress >= stepProgress;
                          const isCurrent = progress < stepProgress && progress >= index * (100 / steps.length);
                          
                          return (
                            <div key={index} className="flex items-center gap-3">
                              {isCompleted ? (
                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                  </svg>
                                </div>
                              ) : (
                                <div className={`w-5 h-5 rounded-full ${isCurrent ? "bg-indigo-600 animate-pulse" : "bg-gray-300"}`}></div>
                              )}
                              <span className={`text-sm ${isCompleted ? "text-green-700 font-medium" : isCurrent ? "text-indigo-700 font-semibold" : "text-gray-500"}`}>
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Error Display */}
                      {extractError && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                          <div className="flex items-center gap-2 text-red-600 text-sm font-medium mb-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Extraction Failed
                          </div>
                          <p className="text-red-700 text-sm">{extractError}</p>
                        </div>
                      )}

                      {/* Extracted Data */}
                      {extractedData ? (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-green-600 text-sm font-medium mb-3">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Data Extracted Successfully
                          </div>
                          
                          {/* Known Fields */}
                          {["passport_number", "surname", "given_names", "nationality", "place_of_birth", "sex", "spouse_name", "documentId", "expiryDate"]
                            .filter((key) => key in extractedData)
                            .map((key) => (
                              <div key={key} className="bg-gray-50 rounded-lg p-3">
                                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                  {LABELS[key] || key}
                                </div>
                                <div className="text-sm font-medium text-gray-900">
                                  {printValue(extractedData[key])}
                                </div>
                              </div>
                            ))}

                          {/* Additional Fields */}
                          {Object.entries(extractedData)
                            .filter(([key]) => !LABELS[key])
                            .map(([key, value]) => (
                              <div key={key} className="bg-gray-50 rounded-lg p-3">
                                <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                                  {key}
                                </div>
                                <div className="text-sm font-medium text-gray-900">
                                  {printValue(value)}
                                </div>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-gray-500 text-sm">
                            No data extracted yet. Click <strong>Upload Document</strong> to process.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {!isVerifying && (
                  <div className="flex justify-end gap-3 mt-4">
                    <button 
                      onClick={handleVerifyAgain}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-all duration-300"
                    >
                      Verify Again
                    </button>
                    <button 
                      onClick={() => setShowModal(false)}
                      className="px-4 py-2 bg-indigo-gradient text-white rounded-xl font-semibold text-sm hover:shadow-indigo transform hover:scale-105 transition-all duration-300"
                    >
                      Confirm & Submit
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default UploadDocuments;
