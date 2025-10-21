import React, { useState } from 'react';
import { Plus, Mail, AlertTriangle, FileText, Send, X } from 'lucide-react';
import Layout from "../../components/Layout";

const crewRecords = [
  { igaCode: "IGA001", name: "John Doe", lastLetter: "Caution Letter" },
  { igaCode: "IGA002", name: "Jane Smith", lastLetter: "Warning Letter" },
  { igaCode: "IGA003", name: "Amit Kumar", lastLetter: "Final Warning Letter" },
  { igaCode: "IGA004", name: "Sarah Wilson", lastLetter: "None" },
  { igaCode: "IGA005", name: "Michael Brown", lastLetter: "Caution Letter" },
];

const letterTemplates = {
  "Caution Letter": "Dear [Name],\n\nThis is a Caution Letter issued due to recent conduct. Please adhere to company policies.\n\nRegards,\nHR Department",
  "Warning Letter": "Dear [Name],\n\nThis is a Warning Letter following previous cautions. Further violations may lead to strict action.\n\nRegards,\nHR Department",
  "Final Warning Letter": "Dear [Name],\n\nThis is your Final Warning Letter. Any further misconduct will result in termination procedures.\n\nRegards,\nHR Department",
};

const Letters: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [igaCode, setIgaCode] = useState("");
  const [name, setName] = useState("");
  const [previousLetter, setPreviousLetter] = useState("");
  const [nextLetter, setNextLetter] = useState("");
  const [letterContent, setLetterContent] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const handleIgaCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value;
    setIgaCode(code);

    const record = crewRecords.find((r) => r.igaCode === code);
    if (record) {
      setName(record.name);
      setPreviousLetter(record.lastLetter);

      let next = "";
      if (record.lastLetter === "None" || record.lastLetter === "") {
        next = "Caution Letter";
      } else if (record.lastLetter === "Caution Letter") {
        next = "Warning Letter";
      } else if (record.lastLetter === "Warning Letter") {
        next = "Final Warning Letter";
      } else {
        next = "Final Warning Letter"; // Already final, still issue again
      }

      setNextLetter(next);
      setLetterContent(letterTemplates[next as keyof typeof letterTemplates].replace("[Name]", record.name));
    } else {
      setName("");
      setPreviousLetter("None");
      setNextLetter("Caution Letter");
      setLetterContent(letterTemplates["Caution Letter"].replace("[Name]", "Crew Member"));
    }
  };

  const handleSendLetter = () => {
    if (!igaCode || !name) {
      alert("Please enter a valid IGA Code");
      return;
    }
    
    alert(`${nextLetter} sent to ${name}`);
    
    // Reset form
    setIgaCode("");
    setName("");
    setPreviousLetter("");
    setNextLetter("");
    setLetterContent("");
    setShowModal(false);
  };

  const handleCancel = () => {
    setIgaCode("");
    setName("");
    setPreviousLetter("");
    setNextLetter("");
    setLetterContent("");
    setShowModal(false);
  };

  const getLetterSeverityColor = (letterType: string) => {
    switch (letterType) {
      case "Caution Letter":
        return "text-amber-600 bg-amber-100";
      case "Warning Letter":
        return "text-orange-600 bg-orange-100";
      case "Final Warning Letter":
        return "text-red-600 bg-red-100";
      default:
        return "text-green-600 bg-green-100";
    }
  };

  const filteredRecords = crewRecords.filter(record =>
    record.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    record.igaCode.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  return (
    <Layout userRole="Admin" onLogout={handleLogout}>
      <div className="transparent">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header Card */}
          <div className="card-glass shadow-indigo border border-indigo-100">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">
                      Letter Management
                    </h1>
                    <p className="text-gray-600">
                      Manage crew disciplinary letters and track record
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowModal(true)}
                  className="btn-indigo flex items-center gap-2 hover:shadow-indigo transform hover:scale-105 transition-all duration-300"
                >
                  <Plus className="h-4 w-4" />
                  Issue Letter
                </button>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="flex flex-wrap justify-center gap-3">
            <div className="min-w-[120px] rounded-xl border-2 border-[#000099]/20 bg-white/90 py-3 px-4 text-center shadow-lg">
              <div className="text-xs font-bold text-[#000099]">TOTAL CREW</div>
              <div className="text-2xl font-extrabold text-[#000099]">{crewRecords.length}</div>
            </div>
            <div className="min-w-[120px] rounded-xl border-2 border-[#000099]/20 bg-white/90 py-3 px-4 text-center shadow-lg">
              <div className="text-xs font-bold text-amber-600">CAUTION</div>
              <div className="text-2xl font-extrabold text-amber-600">
                {crewRecords.filter(r => r.lastLetter === "Caution Letter").length}
              </div>
            </div>
            <div className="min-w-[120px] rounded-xl border-2 border-[#000099]/20 bg-white/90 py-3 px-4 text-center shadow-lg">
              <div className="text-xs font-bold text-orange-600">WARNING</div>
              <div className="text-2xl font-extrabold text-orange-600">
                {crewRecords.filter(r => r.lastLetter === "Warning Letter").length}
              </div>
            </div>
            <div className="min-w-[120px] rounded-xl border-2 border-[#000099]/20 bg-white/90 py-3 px-4 text-center shadow-lg">
              <div className="text-xs font-bold text-red-600">FINAL WARNING</div>
              <div className="text-2xl font-extrabold text-red-600">
                {crewRecords.filter(r => r.lastLetter === "Final Warning Letter").length}
              </div>
            </div>
            <div className="min-w-[120px] rounded-xl border-2 border-[#000099]/20 bg-white/90 py-3 px-4 text-center shadow-lg">
              <div className="text-xs font-bold text-green-600">NO ISSUES</div>
              <div className="text-2xl font-extrabold text-green-600">
                {crewRecords.filter(r => r.lastLetter === "None" || !r.lastLetter).length}
              </div>
            </div>
          </div>

          {/* Search with gradient border */}
          <div className="relative">
            <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
              <div className="relative">
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Search by crew name or IGA code..."
                  className="w-full pr-32 pl-14 py-3 text-sm text-black bg-white rounded-full focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Work in Progress Card */}
          <div className="bg-white/90 border-2 border-amber-200 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-amber-800 flex items-center gap-2">
                  Work in Progress 
                </h2>
                <p className="text-amber-700 text-sm">
                  Enhanced features are being developed
                </p>
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-amber-800 text-sm">
                This section is currently under development. We're working hard to bring you new features and improvements. 
                The basic letter issuing functionality is available, and advanced features will be added soon! 🙌
              </p>
            </div>
          </div>

          {/* Crew Records Table */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border-2 border-[#000099]/20 overflow-hidden">
            <div className="p-4 border-b border-[#000099]/10">
              <h3 className="text-lg font-semibold text-[#000099] flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Crew Records
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#000099] to-[#000066] text-white">
                    <th className="px-6 py-4 text-left font-semibold">IGA Code</th>
                    <th className="px-6 py-4 text-left font-semibold">Crew Name</th>
                    <th className="px-6 py-4 text-left font-semibold">Last Letter Issued</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#000099]/10">
                  {filteredRecords.map((record, idx) => (
                    <tr key={idx} className="hover:bg-[#000099]/5 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm bg-[#000099]/10 text-[#000099] px-2 py-1 rounded-md border border-[#000099]/20">
                          {record.igaCode}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {record.name}
                      </td>
                      <td className="px-6 py-4">
                        {record.lastLetter === "None" || !record.lastLetter ? (
                          <span className="text-green-600 font-medium">No letters issued</span>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getLetterSeverityColor(record.lastLetter)}`}>
                            {record.lastLetter}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {record.lastLetter === "Final Warning Letter" ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            High Risk
                          </span>
                        ) : record.lastLetter === "Warning Letter" ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Medium Risk
                          </span>
                        ) : record.lastLetter === "Caution Letter" ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Low Risk
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            ✓ Good Standing
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredRecords.length === 0 && (
                <div className="py-10 text-center text-[#000099]/70">
                  <FileText className="w-12 h-12 text-[#000099]/30 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-[#000099] mb-2">
                    No records found
                  </h3>
                  <p className="text-[#000099]/70">
                    Try adjusting your search criteria.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border-2 border-[#000099]/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Modal Header */}
                <div className="flex justify-between items-center p-6 border-b border-[#000099]/20">
                  <h2 className="text-xl font-bold text-[#000099] flex items-center gap-2">
                    <Mail className="w-5 h-5" />
                    Issue Letter
                  </h2>
                  <button
                    onClick={handleCancel}
                    className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                  <div className="space-y-6">
                    {/* IGA Code Input */}
                    <div>
                      <label className="block text-sm font-medium text-[#000099] mb-2">
                        IGA Code *
                      </label>
                      <input
                        type="text"
                        value={igaCode}
                        onChange={handleIgaCodeChange}
                        className="w-full px-4 py-3 border-2 border-[#000099]/30 rounded-lg text-sm focus:ring-[#000099]/50 focus:border-[#000099]"
                        placeholder="Enter IGA Code (e.g., IGA001)"
                      />
                    </div>

                    {/* Crew Name Input */}
                    <div>
                      <label className="block text-sm font-medium text-[#000099] mb-2">
                        Crew Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        readOnly
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 text-gray-700"
                        placeholder="Crew name will appear automatically"
                      />
                    </div>

                    {/* Previous Letter Info */}
                    {previousLetter && previousLetter !== "None" && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-5 h-5 text-blue-600" />
                          <h4 className="font-semibold text-blue-800">Previous Record</h4>
                        </div>
                        <p className="text-blue-700 text-sm">
                          This crew member has previously been issued a <strong>{previousLetter}</strong>.
                        </p>
                      </div>
                    )}

                    {/* Letter Preview */}
                    {nextLetter && (
                      <div className="bg-gray-50 border-2 border-[#000099]/20 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <FileText className="w-5 h-5 text-[#000099]" />
                          <h4 className="font-semibold text-[#000099]">{nextLetter}</h4>
                        </div>
                        <div className="bg-white border border-gray-200 rounded-lg p-4">
                          <pre className="text-sm whitespace-pre-wrap text-gray-800 font-mono">
                            {letterContent}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="flex gap-4 mt-6">
                    <button
                      onClick={handleSendLetter}
                      disabled={!igaCode || !name}
                      className="flex-1 bg-[#000099] text-white px-6 py-3 rounded-lg hover:bg-[#000066] transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      Send {nextLetter}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Letters;
