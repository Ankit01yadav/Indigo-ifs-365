import { useEffect, useState } from "react";
import Layout from "../../components/Layout";

// All crew stages in order
const crewStages = [
  "Check-in",
  "B.A Test",
  "Briefing", 
  "Safety Checks",
  "QRH Manual",
  "Competency Cards",
  "Circular Checks",
  "Final Check",
];

// Unique abbreviations for each stage to avoid confusion
const stageAbbreviations: Record<string, string> = {
  "Check-in": "CI",
  "B.A Test": "BA",
  "Briefing": "BR",
  "Safety Checks": "SC",
  "QRH Manual": "QR",
  "Competency Cards": "CC",
  "Circular Checks": "CR",
  "Final Check": "FC",
};

// Sample flight data
const flights = [
  {
    id: "6E1001",
    baseairport: "DEL",
    terminal: "T1",
    type: "type1",
    route: "DEL → BOM",
    departure: "08:30",
    aircraft: "Airbus A320neo",
    crew: [
      { name: "Riya Malhotra", role: "LDE", status: "Safety Checks", phone: "+91 98765 10101" },
      { name: "Anushka Singh", role: "CA", status: "Check-in", phone: "+91 98765 20202" },
      { name: "Sneha Pillai", role: "CA", status: "B.A Test", phone: "+91 98765 30303" },
      { name: "Reena Kumari", role: "CA", status: "Circular Checks", phone: "+91 98765 40404" },
      { name: "Megha Rao", role: "CA", status: "QRH Manual", phone: "+91 98765 50505" },
    ],
  },
  {
    id: "6E2391",
    type: "type1",
    baseairport: "DEL",
    terminal: "T2",
    route: "DEL → BOM",
    departure: "09:00",
    aircraft: "Airbus A320neo",
    crew: [
      { name: "Riya Malhotra", role: "LDE", status: "Safety Checks", phone: "+91 98765 10101" },
      { name: "Anushka Singh", role: "CA", status: "B.A Test", phone: "+91 98765 20202" },
      { name: "Sneha Pillai", role: "CA", status: "Check-in", phone: "+91 98765 30303" },
      { name: "Reena Kumari", role: "CA", status: "Circular Checks", phone: "+91 98765 40404" },
      { name: "Megha Rao", role: "CA", status: "QRH Manual", phone: "+91 98765 50505" },
    ],
  },
  {
    id: "6E3081",
    type: "type1",
    baseairport: "BOM",
    terminal: "T2",
    route: "DEL → BOM",
    departure: "09:30",
    aircraft: "Airbus A320neo",
    crew: [
      { name: "Riya Malhotra", role: "LDE", status: "Safety Checks", phone: "+91 98765 10101" },
      { name: "Anushka Singh", role: "CA", status: "Final Check", phone: "+91 98765 20202" },
      { name: "Sneha Pillai", role: "CA", status: "B.A Test", phone: "+91 98765 30303" },
      { name: "Reena Kumari", role: "CA", status: "Circular Checks", phone: "+91 98765 40404" },
      { name: "Megha Rao", role: "CA", status: "QRH Manual", phone: "+91 98765 50505" },
    ],
  },
  {
    id: "6E2241",
    type: "type2",
    baseairport: "AMD",
    terminal: "T1",
    route: "DEL → BOM",
    departure: "10:30",
    aircraft: "Airbus A320neo",
    crew: [
      { name: "Riya Malhotra", role: "LDE", status: "Safety Checks", phone: "+91 98765 10101" },
      { name: "Anushka Singh", role: "CA", status: "Check-in", phone: "+91 98765 20202" },
      { name: "Sneha Pillai", role: "CA", status: "B.A Test", phone: "+91 98765 30303" },
      { name: "Reena Kumari", role: "CA", status: "Circular Checks", phone: "+91 98765 40404" },
      { name: "Megha Rao", role: "CA", status: "QRH Manual", phone: "+91 98765 50505" },
    ],
  },
  {
    id: "6E2002",
    type: "type2",
    route: "BOM → MAA",
    departure: "09:45",
    aircraft: "Boeing 737",
    crew: [
      { name: "Kavita Joshi", role: "LDE", status: "Safety Checks", phone: "+91 98765 60606" },
      { name: "Neha Kapoor", role: "CA", status: "Briefing", phone: "+91 98765 70707" },
      { name: "Riya Sharma", role: "CA", status: "B.A Test", phone: "+91 98765 80808" },
      { name: "Tanya Verma", role: "CA", status: "Final Check", phone: "+91 98765 90909" },
      { name: "Sneha Singh", role: "CA", status: "QRH Manual", phone: "+91 98765 00000" },
    ],
  },
  {
    id: "6E1302",
    type: "type2",
    route: "BOM → MAA",
    departure: "10:30",
    aircraft: "Boeing 737",
    crew: [
      { name: "Kavita Joshi", role: "LDE", status: "Safety Checks", phone: "+91 98765 60606" },
      { name: "Neha Kapoor", role: "CA", status: "Competency Cards", phone: "+91 98765 70707" },
      { name: "Riya Sharma", role: "CA", status: "B.A Test", phone: "+91 98765 80808" },
      { name: "Tanya Verma", role: "CA", status: "Final Check", phone: "+91 98765 90909" },
      { name: "Sneha Singh", role: "CA", status: "QRH Manual", phone: "+91 98765 00000" },
    ],
  },
  {
    id: "6E4502",
    type: "type2",
    route: "BOM → MAA",
    departure: "10:45",
    aircraft: "Boeing 737",
    crew: [
      { name: "Kavita Joshi", role: "LDE", status: "Safety Checks", phone: "+91 98765 60606" },
      { name: "Neha Kapoor", role: "CA", status: "Final Check", phone: "+91 98765 70707" },
      { name: "Riya Sharma", role: "CA", status: "B.A Test", phone: "+91 98765 80808" },
      { name: "Tanya Verma", role: "CA", status: "Final Check", phone: "+91 98765 90909" },
      { name: "Sneha Singh", role: "CA", status: "QRH Manual", phone: "+91 98765 00000" },
    ],
  }
];

const FlightOperations = () => {
  const [animateStages, setAnimateStages] = useState(false);
  const [selectedType, setSelectedType] = useState("type1");

  useEffect(() => {
    const timer = setTimeout(() => setAnimateStages(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const filteredFlights = flights.filter(flight => flight.type === selectedType);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="space-y-3">
        {/* Compact Header Card */}
        <div className="card-glass shadow-md border border-indigo-100">
          <div className="p-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Header Content */}
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-gradient rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">✈️</span>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">
                    Flight Operations
                  </h2>
                  <p className="text-xs text-gray-600">
                    Monitor crew status and flight operations in real-time
                  </p>
                </div>
              </div>

              {/* Compact Toggle Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedType("type1")}
                  className={`px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-300 ${
                    selectedType === "type1" 
                      ? "bg-indigo-gradient text-white shadow-sm transform scale-105" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Detailed
                </button>
                <button
                  onClick={() => setSelectedType("type2")}
                  className={`px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-300 ${
                    selectedType === "type2" 
                      ? "bg-indigo-gradient text-white shadow-sm transform scale-105" 
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Compact
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Flight Cards */}
        <div className="space-y-2">
          {filteredFlights.map((flight, fIdx) => (
            <div
              key={flight.id}
              className={`card-glass p-3 transition-all duration-300 hover:shadow-md animate-fade-in-up ${
                fIdx === 0 ? "border-l-4 border-l-red-500 bg-red-50/20" : ""
              }`}
              style={{ animationDelay: `${fIdx * 50}ms` }}
            >
              {/* Compact Flight Header */}
              <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center mb-3 gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-indigo-gradient rounded-md flex items-center justify-center">
                    <span className="text-white font-bold text-xs">✈️</span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-indigo-primary flex items-center gap-2">
                      {flight.id}
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                        {flight.departure}
                      </span>
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <span>{flight.aircraft}</span>
                      <span>•</span>
                      <span>{flight.route}</span>
                    </div>
                  </div>
                </div>

                {/* Compact Status Badge */}
                <div className="flex gap-2">
                  {fIdx === 0 && (
                    <div className="bg-red-500 text-white px-2 py-1 rounded-lg font-medium text-xs animate-pulse">
                      ⚠️ 30min
                    </div>
                  )}
                  {fIdx !== 0 && (
                    <div className="bg-green-100 text-green-700 px-2 py-1 rounded-lg font-medium text-xs">
                      ✅ 2hr
                    </div>
                  )}
                </div>
              </div>

              {/* Compact Crew List */}
              <div className="space-y-3">
                {flight.crew.map((member, idx) => {
                  const currentIndex = crewStages.indexOf(member.status);
                  const isDetailed = selectedType === "type1";

                  return (
                    <div key={idx} className="space-y-2">
                      {/* Compact Crew Member Info */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50 p-2 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 bg-indigo-gradient rounded-full flex items-center justify-center text-white font-bold text-xs">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`font-medium text-sm ${
                                member.status === "Check-in" ? "text-red-600" : "text-gray-900"
                              }`}>
                                {member.name}
                              </span>
                              <span className="text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-medium">
                                {member.role}
                              </span>
                              <a 
                                href={`tel:${member.phone}`} 
                                className="text-indigo-600 hover:text-indigo-800 transition-colors text-xs"
                                title={`Call ${member.name}`}
                              >
                                📞
                              </a>
                            </div>
                          </div>
                        </div>

                        {/* Compact Status Indicators */}
                        <div className="flex items-center gap-2">
                          {member.status === "Check-in" && (
                            <div className="flex items-center gap-1 text-red-600 text-xs font-medium animate-pulse">
                              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-ping"></span>
                              Action Required
                            </div>
                          )}
                          {member.status === "QRH Manual" && (
                            <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                              On Track
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Compact Progress Tracker */}
                      <div className="bg-white rounded-lg p-2 shadow-sm border border-gray-100">
                        <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
                          {crewStages.map((stage, i) => {
                            const stageIndex = crewStages.indexOf(stage);
                            const isCompleted = stageIndex < currentIndex;
                            const isCurrent = stageIndex === currentIndex;
                            const isFinal = stageIndex === crewStages.length - 1;

                            // Status colors
                            let statusClasses = "";
                            if (isCompleted) {
                              statusClasses = "bg-indigo-primary text-white";
                            } else if (isCurrent) {
                              if (stage === "Check-in") {
                                statusClasses = "bg-red-500 text-white animate-pulse";
                              } else if (stage === "QRH Manual") {
                                statusClasses = "bg-yellow-400 text-black";
                              } else if (isFinal) {
                                statusClasses = "bg-green-500 text-white";
                              } else {
                                statusClasses = "bg-indigo-primary text-white animate-pulse";
                              }
                            } else {
                              statusClasses = "bg-gray-200 text-gray-500";
                            }

                            return (
                              <div key={i} className="relative group flex items-center">
                                {/* Compact Stage Circle/Pill */}
                                <div
                                  className={`
                                    ${isDetailed 
                                      ? "px-2 py-1 rounded-lg text-xs font-medium" 
                                      : "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                                    }
                                    ${statusClasses}
                                    transition-all duration-300 hover:scale-110 cursor-pointer
                                  `}
                                >
                                  {isDetailed ? stage : stageAbbreviations[stage]}
                                </div>

                                {/* Compact Progress Line */}
                                {i < crewStages.length - 1 && (
                                  <div className={`
                                    w-2 sm:w-4 h-0.5 mx-0.5 transition-colors duration-300
                                    ${isCompleted ? "bg-indigo-primary" : "bg-gray-300"}
                                  `} />
                                )}

                                {/* Tooltip for compact view */}
                                {!isDetailed && (
                                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 hidden group-hover:block bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50">
                                    {stage}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Compact Summary Stats */}
     
      </div>
    </Layout>
  );
};

export default FlightOperations;
