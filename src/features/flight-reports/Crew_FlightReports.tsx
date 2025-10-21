import React, { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { Send, RefreshCw, MessageCircle, Loader2, LogOut, Calendar, Plane, Clock } from "lucide-react";
import Layout from "../../components/Layout";
import dayjs from "dayjs";

const FLIGHT_REPORT_API_URL = (window as any).FLIGHT_REPORT_API_URL || "https://6e-ifs-flight-report-dev.goindigo.in/";

const levels = ["DEBUG", "INFO", "WARN", "ERROR"] as const;
type LogLevel = (typeof levels)[number];

interface LogEntry {
  ts: string;
  level: LogLevel;
  msg: string;
}

function useLogger(initialLevel: LogLevel = "INFO") {
  const [level, setLevel] = useState<LogLevel>(initialLevel);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const thresholdIndex = levels.indexOf(level);

  const log = useCallback(
    (lvl: LogLevel, msg: string, ctx?: any) => {
      if (levels.indexOf(lvl) >= thresholdIndex) {
        const ts = new Date().toISOString();
        setEntries((e) => [...e, { ts, level: lvl, msg }]);
        const payload = ctx ? { msg, ctx } : { msg };
        if (lvl === "ERROR") console.error("[FRONTEND]", ts, lvl, payload);
        else if (lvl === "WARN") console.warn("[FRONTEND]", ts, lvl, payload);
        else if (lvl === "INFO") console.info("[FRONTEND]", ts, lvl, payload);
        else console.debug("[FRONTEND]", ts, lvl, payload);
      }
    },
    [thresholdIndex]
  );

  const clear = useCallback(() => setEntries([]), []);
  return { level, setLevel, entries, log, clear };
}

// API functions (keeping the same as original)
interface CategoriesResponse {
  categories: string[];
}
async function apiGetCategories(): Promise<CategoriesResponse> {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/categories`);
  if (!res.ok) throw new Error(`categories failed: ${res.status}`);
  return res.json();
}

interface SubcategoriesResponse {
  subcategories: string[];
}
async function apiGetSubcategories(category: string): Promise<SubcategoriesResponse> {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/subcategories?category=${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error(`subcategories failed: ${res.status}`);
  return res.json();
}

interface ChatPayload {
  session_id: string | null;
  flight_number: string;
  category: string;
  subcategory: string;
  user_input: string;
}
interface ChatResponse {
  reply: string;
  session_id?: string;
}
async function apiChat(payload: ChatPayload): Promise<ChatResponse> {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`chat failed: ${res.status}`);
  return res.json();
}

interface FinalReportSummaryItem {
  ticket_id: string;
  category: string;
  subcategory: string;
  summary: string;
}
interface FinalizeResponse {
  summary: FinalReportSummaryItem[];
}
async function apiFinalize(session_id: string): Promise<FinalizeResponse> {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/finalize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id })
  });
  if (!res.ok) throw new Error(`finalize failed: ${res.status}`);
  return res.json();
}

async function apiSendDateSelection(iga_code: string, date: string) {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/crew_manifest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ iga_code, date })
  });
  if (!res.ok) throw new Error(`date selection failed: ${res.status}`);
  return res.json();
}

async function apiSendFlightSelection(date: string, fltno: string, iga_code: string) {
  const res = await fetch(`${FLIGHT_REPORT_API_URL}/flight_select`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date, fltno, iga_code })
  });
  if (!res.ok) throw new Error(`flight selection failed: ${res.status}`);
  return res.json();
}

interface ChatBubbleProps {
  role: "user" | "assistant" | "";
  text: string;
}
function ChatBubble({ role, text }: ChatBubbleProps) {
  const isUser = role === "user";
  return (
    <div className={`w-full flex animate-fade-in-up ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[78%] rounded-2xl p-4 shadow-md transition-all duration-300 hover:shadow-lg ${
          isUser 
            ? "bg-indigo-gradient text-white" 
            : "bg-gray-50 text-gray-900 border border-gray-200"
        }`}
      >
        <div className={`text-xs mb-2 font-medium ${isUser ? "text-indigo-100" : "text-gray-500"}`}>
          {isUser ? "You" : "Assistant"}
        </div>
        <div className="whitespace-pre-wrap leading-relaxed text-sm">{text}</div>
      </div>
    </div>
  );
}

interface LogPanelProps {
  entries: LogEntry[];
  level: LogLevel;
  setLevel: React.Dispatch<React.SetStateAction<LogLevel>>;
  onClear: () => void;
}


interface ChatMessage {
  role: "user" | "assistant" | "";
  text: string;
  options?: string[];
}

type AppStage = "date" | "flight" | "category" | "subcategory" | "message" | "finalized" | "finalizeOptions";

export default function FlightReport() {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [stage, setStage] = useState<AppStage>("date");
  const [flightNumber, setFlightNumber] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [subcategory, setSubcategory] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [finalReports, setFinalReports] = useState<FinalizeResponse[]>([]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>(dayjs().format("YYYY-MM-DD"));
  const [igaCode] = useState<string>("IGA28060");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [crewFlights, setCrewFlights] = useState<any[]>([]);
  const [showFlights, setShowFlights] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(true);
  const [flightSummaries, setFlightSummaries] = useState<any>({});

  const { entries, log, level, setLevel, clear } = useLogger("INFO");
  const [loadingCrew, setLoadingCrew] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (stage === "category") {
      apiGetCategories()
        .then(data => setCategories(data.categories || []))
        .catch(() => log("ERROR", "Failed to fetch categories"));
    }
  }, [stage, log]);

  // Calendar component
  const HorizontalCalendar = () => {
    if (!calendarVisible) return null;
    const today = dayjs();
    const days = Array.from({ length: 10 }, (_, i) =>
      today.subtract(i, "day").format("YYYY-MM-DD")
    ).reverse();

    return (
      <div className="card-glass shadow-md border border-indigo-100 mx-4 mb-4 animate-fade-in-up">
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-primary" />
            Select Date
          </h3>
          
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((date, index) => (
              <button
                key={date}
                onClick={async () => {
                  setSelectedDate(date);
                  setLoadingCrew(true);
                  setCrewFlights([]);
                  setFlightSummaries({});
                  setShowFlights(false);
                  try {
                    const res = await apiSendDateSelection(igaCode, date);
                    setCrewFlights(res.crew_manifest || []);
                    setFlightSummaries(res.summaries || {});
                    setShowFlights(true);
                    log("INFO", `Date selected: ${date}`);
                  } catch {
                    log("ERROR", "Failed to send date selection");
                    setCrewFlights([]);
                    setShowFlights(false);
                  }
                  setLoadingCrew(false);
                }}
                className={`px-4 py-3 rounded-xl border-2 font-medium transition-all duration-300 hover:scale-105 flex-shrink-0 animate-stagger-${index + 1} ${
                  selectedDate === date 
                    ? "bg-indigo-gradient text-white shadow-indigo border-indigo-primary" 
                    : "bg-white text-indigo-primary border-indigo-200 hover:border-indigo-primary hover:bg-indigo-50"
                }`}
              >
                <div className="text-sm font-bold">{dayjs(date).format("DD")}</div>
                <div className="text-xs">{dayjs(date).format("MMM")}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Helper for flight box color
  function getFlightBoxColor(summaryObj: any) {
    if (!summaryObj) return "bg-gray-100 border-gray-200";
    if (summaryObj.complete === true) return "bg-green-100 border-green-300";
    if (summaryObj.complete === false && summaryObj.summary == null) return "bg-red-100 border-red-300";
    if (summaryObj.complete === false && summaryObj.summary != null) return "bg-yellow-100 border-yellow-300";
    return "bg-gray-100 border-gray-200";
  }

  // Flight selection bar
  const CrewFlightsBar = () => {
    if (!showFlights || crewFlights.length === 0 || !calendarVisible) return null;
    
    return (
      <div className="card-glass shadow-md border border-indigo-100 mx-4 mb-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div className="p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Plane className="w-5 h-5 text-indigo-primary" />
            Your Flights for {dayjs(selectedDate).format("DD MMM YYYY")}
          </h3>
          
          <div className="flex gap-3 overflow-x-auto pb-2">
            {crewFlights.map((flight, idx) => {
              const summaryObj = flightSummaries[flight.fltno];
              const colorClasses = getFlightBoxColor(summaryObj);
              
              return (
                <button
                  key={idx}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center min-w-[120px] transition-all duration-300 hover:scale-105 hover:shadow-md animate-stagger-${idx + 1} ${colorClasses}`}
                  onClick={async () => {
                    try {
                      const res = await apiSendFlightSelection(selectedDate, flight.fltno || "N/A", igaCode);
                      log("INFO", `Flight selected: ${flight.fltno || "N/A"} on ${selectedDate}`);
                      setCalendarVisible(false);
                      setShowFlights(false);
                      setStage("category");
                      
                      if (res.message) {
                        const botMsgs = res.message.split("<br>").map((msg: string) => ({
                          role: "assistant" as const,
                          text: msg.trim()
                        }));
                        setMessages(botMsgs);
                      }
                      
                      if (summaryObj && (summaryObj.complete === true || (summaryObj.complete === false && summaryObj.summary != null))) {
                        setFinalReports([{ summary: summaryObj.summary || [] }]);
                      } else {
                        setFinalReports([]);
                      }
                    } catch {
                      log("ERROR", "Failed to send flight selection");
                    }
                  }}
                >
                  <div className="text-lg font-bold text-gray-900">{flight.fltno || "N/A"}</div>
                  <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                    <span>{flight.dep}</span>
                    <span>→</span>
                    <span>{flight.arr}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs">
                    <Clock className="w-3 h-3" />
                    <span>{flight.std || "TBD"}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Show calendar/crew bar on mouse over
  useEffect(() => {
    if (!calendarVisible) {
      const handleMouseMove = () => setCalendarVisible(true);
      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }
  }, [calendarVisible]);

  // Handle sending user input
  const handleSend = async (userText?: string) => {
    const text = userText || input;
    if (!text.trim()) return;
    setInput("");
    setMessages(m => [...m, { role: "user", text }]);

    if (stage === "category") {
      setCategory(text);
      setMessages(m => [...m, { role: "assistant", text: "Loading subcategories..." }]);
      try {
        const data = await apiGetSubcategories(text);
        setSubcategories(data.subcategories || []);
        setMessages(m => [...m, { role: "assistant", text: "Choose the relevant issue under this category:", options: data.subcategories }]);
        setStage("subcategory");
      } catch {
        setMessages(m => [...m, { role: "assistant", text: "❌ Failed to load subcategories." }]);
      }
      return;
    }

    if (stage === "subcategory") {
      setSubcategory(text);
      setMessages(m => [...m, { role: "assistant", text: "Please describe the incident in detail:" }]);
      setStage("message");
      return;
    }

    if (stage === "message") {
      const payload: ChatPayload = {
        session_id: sessionId,
        flight_number: flightNumber,
        category,
        subcategory,
        user_input: text
      };
      try {
        const result = await apiChat(payload);
        setMessages(m => [...m, { role: "assistant", text: result.reply }]);
        if (!sessionId && result.session_id) setSessionId(result.session_id);
        if (result.reply && result.reply.toLowerCase().includes("thank you. the report is now complete.")) {
          setStage("finalized");
        }
      } catch {
        setMessages(m => [...m, { role: "assistant", text: "❌ Error during chat." }]);
      }
      return;
    }
  };

  // Option click handler
  const handleOptionClick = async (value: string) => {
    if (stage === "category") {
      await handleSend(value);
    } else if (stage === "subcategory") {
      await handleSend(value);
    }
  };

  // Finalize section
  const FinalizeSection = () => (
    <div className="card-glass shadow-md border border-indigo-100 animate-fade-in-up">
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
          Issues Reported
        </h3>
        
        <div className="space-y-4">
          {finalReports.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <MessageCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500">No issues reported yet</p>
            </div>
          )}
          
          {finalReports.map((report, idx) => (
            <div key={idx} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-indigo-200 animate-fade-in-up">
              <div className="text-sm font-semibold text-indigo-primary mb-2">Issue #{idx + 1}</div>
              <div className="space-y-1 text-sm">
                <div><strong>Ticket ID:</strong> <span className="font-mono">{report.summary[0]?.ticket_id}</span></div>
                <div><strong>Category:</strong> {report.summary[0]?.category}</div>
                <div><strong>Subcategory:</strong> {report.summary[0]?.subcategory}</div>
                <div><strong>Summary:</strong> {report.summary[0]?.summary}</div>
              </div>
            </div>
          ))}
        </div>
        
        {(finalReports.length > 0 && stage === "finalizeOptions") && (
          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => {
                  setSubmitted(true);
                  setMessages(m => [...m, { role: "assistant", text: "All reports submitted successfully! Thank you for your diligence." }]);
                  setFinalReports([]);
                  setSessionId(null);
                  setStage("date");
                  setFlightNumber(""); setCategory(""); setSubcategory("");
                  setInput("");
                  setCalendarVisible(true);
                  setShowFlights(false);
                  setCrewFlights([]);
                }}
                disabled={submitted || finalReports.length === 0}
                className="btn-indigo w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Report
              </button>
              
              <button
                onClick={() => {
                  setSubmitted(false);
                  setFlightNumber(""); setCategory(""); setSubcategory("");
                  setSessionId(null);
                  setStage("category");
                  setInput("");
                  setMessages([
                    { role: "assistant", text: "Let's add another issue. Please select the category:" }
                  ]);
                }}
                className="btn-indigo-outline w-full"
              >
                Add Another
              </button>
              
              <button
                onClick={() => {
                  setFinalReports([]);
                  setStage("date");
                  setMessages([]);
                  setSubmitted(false);
                  setFlightNumber(""); setCategory(""); setSubcategory("");
                  setInput("");
                  setCalendarVisible(true);
                  setShowFlights(false);
                  setCrewFlights([]);
                }}
                className="px-4 py-2 border-2 border-red-300 text-red-600 rounded-xl font-semibold hover:bg-red-50 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // New report handler
  const reset = async () => {
    setFlightNumber("");
    setCategory("");
    setSubcategory("");
    setSessionId(null);
    setFinalReports([]);
    setSubmitted(false);
    setStage("date");
    setInput("");
    setMessages([]);
    setCalendarVisible(true);
    setShowFlights(false);
    setCrewFlights([]);
    setFlightSummaries({});
    setLoadingCrew(true);
    try {
      const res = await apiSendDateSelection(igaCode, selectedDate);
      setCrewFlights(res.crew_manifest || []);
      setFlightSummaries(res.summaries || {});
      setShowFlights(true);
      log("INFO", `Date selected: ${selectedDate}`);
    } catch {
      log("ERROR", "Failed to send date selection");
      setCrewFlights([]);
      setShowFlights(false);
    }
    setLoadingCrew(false);
  };

  const canSend = useMemo(() => {
    return (stage === "category" || stage === "message") && !!input.trim();
  }, [stage, input]);

  // Option button renderer
  const renderOptions = (options: string[], onClick: (value: string) => void) => (
    <div className="flex flex-wrap gap-2 mt-4 animate-fade-in-up">
      {options.map((option, idx) => (
        <button
          key={idx}
          onClick={() => onClick(option)}
          className="px-4 py-2 bg-white border-2 border-indigo-200 text-indigo-primary rounded-xl hover:border-indigo-primary hover:bg-indigo-50 transition-all duration-300 hover:scale-105 text-sm font-medium animate-stagger"
          style={{ animationDelay: `${idx * 50}ms` }}
        >
          {option}
        </button>
      ))}
    </div>
  );

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 mb-1">
                    Flight Report Assistant
                  </h1>
                  <p className="text-sm text-gray-600">
                    Fill your flight reports with AI assistance
                  </p>
                </div>
              </div>

              <button
                onClick={reset}
                disabled={loadingCrew}
                className="btn-indigo-outline flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw size={16} className={loadingCrew ? "animate-spin" : ""} />
                New Report
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Section */}
        <HorizontalCalendar />

        {/* Crew Flights Section */}
        <CrewFlightsBar />

        {/* Loading Animation */}
        {loadingCrew && (
          <div className="card-glass shadow-md border border-indigo-100 p-8 animate-fade-in-up">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary mr-3"></div>
              <span className="text-indigo-primary font-semibold">Loading crew manifest...</span>
            </div>
          </div>
        )}

        {/* Main Chat and Reports Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chat Section */}
          <div className="lg:col-span-2">
            <div className="card-glass shadow-md border border-indigo-100">
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-indigo-primary" />
                  Conversation
                </h3>
                
                <div className="bg-white rounded-xl border border-gray-200 h-96 flex flex-col">
                  <div className="flex-1 overflow-auto p-4 space-y-4 scrollbar-thin">
                    {messages.map((m, i) => (
                      <ChatBubble key={i} role={m.role} text={m.text} />
                    ))}
                    
                    {/* Category selection buttons */}
                    {stage === "category" && categories.length > 0 && renderOptions(categories, async (cat) => {
                      setCategory(cat);
                      setMessages(m => [...m, { role: "user", text: cat }]);
                      setMessages(m => [...m, { role: "assistant", text: "Loading subcategories..." }]);
                      try {
                        const data = await apiGetSubcategories(cat);
                        setSubcategories(data.subcategories || []);
                        setStage("subcategory");
                        setMessages(m => [...m, { role: "assistant", text: "Choose the relevant issue under this category:" }]);
                      } catch {
                        setMessages(m => [...m, { role: "assistant", text: "❌ Failed to load subcategories." }]);
                      }
                    })}
                    
                    {/* Subcategory selection buttons */}
                    {stage === "subcategory" && subcategories.length > 0 && renderOptions(subcategories, async (subcat) => {
                      setSubcategory(subcat);
                      setMessages(m => [...m, { role: "user", text: subcat }]);
                      setMessages(m => [...m, { role: "assistant", text: "Please describe the incident in detail:" }]);
                      setStage("message");
                    })}
                    
                    <div ref={messagesEndRef} />
                  </div>
                  
                  {/* Input Section */}
                  {stage === "message" && (
                    <div className="border-t border-gray-200 p-4">
                      <div className="flex gap-3">
                        <input
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          placeholder="Describe the incident in detail..."
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          onKeyDown={e => (e.key === "Enter" && !!input.trim()) && handleSend()}
                        />
                        <button
                          onClick={() => handleSend()}
                          disabled={!input.trim()}
                          className={`px-6 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 ${
                            input.trim() 
                              ? "bg-indigo-gradient text-white hover:shadow-indigo transform hover:scale-105" 
                              : "bg-gray-100 text-gray-400 cursor-not-allowed"
                          }`}
                        >
                          <Send size={16} />
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                  
                  {/* Finalize Button */}
                  {(stage === "finalized" || stage === "finalizeOptions") && (
                    <div className="border-t border-gray-200 p-4">
                      <button
                        onClick={async () => {
                          if (!sessionId) return;
                          try {
                            const result = await apiFinalize(sessionId);
                            setFinalReports(reports => [...reports, result]);
                            setMessages(m => [...m, { role: "assistant", text: "📝 Report finalized! See the summary in the right panel." }]);
                            setFlightNumber(""); setCategory(""); setSubcategory(""); setSessionId(null);
                            setStage("finalizeOptions");
                            setInput("");
                          } catch {
                            setMessages(m => [...m, { role: "assistant", text: "❌ Finalization failed." }]);
                          }
                        }}
                        disabled={!sessionId}
                        className="btn-indigo w-full flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Loader2 className={sessionId ? "animate-spin" : ""} size={16} />
                        Finalize Current Issue
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Reports Summary Section */}
          <div className="lg:col-span-1">
            <FinalizeSection />
          </div>
        </div>

    
      </div>
    </Layout>
  );
}
