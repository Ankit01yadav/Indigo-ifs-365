import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  BarChart,
  AreaChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import CountUp from "react-countup";
import DatePicker from "react-datepicker";
import { Brain, Zap, Sparkles } from "lucide-react";
import "react-datepicker/dist/react-datepicker.css";
import { Search, Filter, Pencil, Trash, Eye, Download } from "lucide-react";
import ChartType from "./charttype";
import Layout from "../../components/Layout";

type FlightReport = {
  id: string;
  flight: string;
  route: string;
  LDE: string;
  date: string;
  approved: boolean;
};


const FlightReports: React.FC = () => {
  const role = localStorage.getItem("userRole") || "Guest";
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("last7days");
  const [customStart, setCustomStart] = useState<Date | null>(null);
  const [customEnd, setCustomEnd] = useState<Date | null>(null);
  const [jsonData, setJsonData] = useState<any>(null);
  const [query, setQuery] = useState("");
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [filter, setFilter] = useState("ALL");

  const API_URL = `${window.IFS_365_API_URL}/api/flight-report-dashboard`;

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  const piecolor2 = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#A28EFF",
    "#FF6699",
    "#33CCFF",
    "#FF6666",
  ];

  const getDateRange = () => {
    const now = new Date();
    let start: Date | null = null;
    let end: Date = now;

    switch (selectedFilter) {
      case "last7days":
        start = new Date();
        start.setDate(now.getDate() - 7);
        break;
      case "last2weeks":
        start = new Date();
        start.setDate(now.getDate() - 14);
        break;
      case "lastMonth":
        start = new Date();
        start.setMonth(now.getMonth() - 1);
        break;
      case "custom":
        if (customStart && customEnd) {
          const diff = (customEnd.getTime() - customStart.getTime()) / (1000 * 60 * 60 * 24);
          if (diff <= 90) {
            start = customStart;
            end = customEnd;
          }
        }
        break;
      default:
        start = new Date();
        start.setDate(now.getDate() - 7);
    }

    return { start, end };
  };

  useEffect(() => {
    fetchInitialDashboard();
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [selectedFilter, customStart, customEnd]);

  const fetchInitialDashboard = async () => {
    try {
      const response = await fetch(`${API_URL}`);
      const result = await response.json();
      setDashboardData(result.dashboard);
    } catch (error) {
      console.error("Error loading initial dashboard:", error);
    }
  };

  const fetchDashboard = async () => {
    const { start, end } = getDateRange();
    if (!start || !end) return;

    const startParam = formatDate(start);
    const endParam = formatDate(end);

    try {
      const response = await fetch(
        `${API_URL}?start_date=${startParam}&end_date=${endParam}`
      );
      const result = await response.json();
      setDashboardData(result.dashboard);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter(e.target.value);
  };

  const handleSearch = async (e: React.FormEvent, quicktxt = "") => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${window.IFS_365_API_URL}/api/ai-search?query=${query}&type=flight_report`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setJsonData(data);
    } catch (error) {
      console.error("Error fetching ReportInsight data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const getApprovalColor = (approved: boolean): string =>
    approved
      ? "bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium"
      : "bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium";

  const quickChips = [
        {
            label: "How many flight reports per day",
            color: "from-sky-200 to-sky-300"
        },
        {
            label: "Top reported issues",
            color: "from-sky-200 to-sky-300"
        },
        {
            label: "Most issues in which sector",
            color: "from-sky-200 to-sky-300"
        },
    ];

  const handleQuickChipClick = (event: React.MouseEvent, label: string) => {
    event.preventDefault();
    setQuery(label);
    handleSearch(event as any, label);
  };

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="space-y-4">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 mb-1">Flight Reports</h1>
                  <p className="text-sm text-gray-600">Review and manage flight reports with AI insights</p>
                </div>
              </div>

              {/* Date Filter */}
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm"
              >
                <option value="last7days">Last 7 Days</option>
                <option value="last2weeks">Last 2 Weeks</option>
                <option value="lastMonth">Last Month</option>
                <option value="custom">Custom Date Range</option>
              </select>

              {selectedFilter === "custom" && (
                <div className="flex gap-2">
                  <DatePicker
                    selected={customStart}
                    onChange={(date) => setCustomStart(date)}
                    selectsStart
                    startDate={customStart}
                    endDate={customEnd}
                    placeholderText="Start Date"
                    className="px-2 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    dateFormat="yyyy-MM-dd"
                  />
                  <DatePicker
                    selected={customEnd}
                    onChange={(date) => setCustomEnd(date)}
                    selectsEnd
                    startDate={customStart}
                    endDate={customEnd}
                    placeholderText="End Date"
                    className="px-2 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    dateFormat="yyyy-MM-dd"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Search Bar */}
      <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
                    <div className="p-6">
                        <form onSubmit={handleSearch} className="relative w-full">
                            <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
                                <div className="relative bg-white rounded-full">
                                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                                        <Brain className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <input
                                        name="query"
                                        type="text"
                                        placeholder="Ask me anything about your flight data..."
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        className="w-full pl-12 pr-24 py-4 text-sm bg-transparent rounded-full focus:outline-none"
                                    />
                                    {query.trim() !== "" && (
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-indigo-gradient text-white rounded-full font-semibold hover:shadow-indigo transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                                        >
                                            {loading ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            ) : (
                                                <>
                                                    <Zap className="w-4 h-4" />
                                                    Ask
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </div>
                            <button type="submit" className="hidden" aria-hidden="true" />
                        </form>

                        {/* Quick Action Chips */}
                        <div className="mt-6">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-indigo-primary" />
                                Quick Questions
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                {quickChips.map((item: any, index: number) => (
                                    <button
                                        key={index}
                                        onClick={(event) => handleQuickChipClick(event, item.label)}
                                        disabled={loading}
                                        className={`group relative px-4 py-3 bg-gradient-to-r ${item.color} text-blue-800 rounded-xl font-medium text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed animate-stagger-${index + 1} flex items-center gap-2`}
                                    >
                                        <div className="flex items-center gap-2">
                                            {item.icon}
                                            {item.label}
                                        </div>
                                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 rounded-xl transition-opacity duration-300"></div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>



        {/* Loading State */}
        {loading && (
          <div className="card-glass shadow-md border border-gray-200 p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary mr-3"></div>
              <span className="text-gray-500">Analyzing Data...</span>
            </div>
          </div>
        )}

        {/* AI Response */}
        {jsonData && (
          <ChartType jsonData={jsonData} query={query} type="flight_report" />
        )}

        {/* Summary Cards */}
        {dashboardData?.fleet_types && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
  {dashboardData.fleet_types.map((fleet: any, idx: number) => {
    // ✅ Define color schemes for each fleet type
    const fleetColors: { [key: string]: { bg: string; text: string; label: string } } = {
      "AIRBUS - 320": {
        bg: "from-blue-50 to-blue-100",
        text: "text-blue-700",
        label: "text-blue-600"
      },
      "AIRBUS - 321": {
        bg: "from-indigo-50 to-indigo-100",
        text: "text-indigo-700",
        label: "text-indigo-600"
      },
      "ATR": {
        bg: "from-purple-50 to-purple-100",
        text: "text-violet-700",
        label: "text-violet-600"
      },
      "Total": {
        bg: "from-green-50 to-green-100",
        text: "text-green-700",
        label: "text-green-600"
      }
    };

    // Get color scheme for current fleet, default to IndiGo colors
    const colorScheme = fleetColors[fleet.name] || {
      bg: "from-blue-50 to-indigo-100",
      text: "text-[#000099]",
      label: "text-gray-600"
    };

    return (
      <div 
        key={idx} 
        className={`bg-gradient-to-br ${colorScheme.bg} rounded-2xl p-6 border border-white shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer`}
        style={{animation: `fadeInUp 0.8s ease-out ${idx * 100}ms both`}}
      >
        <div className="text-center">
          <h3 className={`text-sm font-semibold ${colorScheme.label} mb-2`}>
            {fleet.name || "Total"}
          </h3>
          <p className={`text-3xl font-bold ${colorScheme.text}`}>
            <CountUp end={fleet.count} duration={2} />
          </p>
        </div>
      </div>
    );
  })}
</div>

        )}

        {/* Dashboard Section */}
        {loadingDashboard ? (
          <div className="card-glass shadow-md border border-gray-200 p-8">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary mr-3"></div>
              <span className="text-gray-500">Loading dashboard...</span>
            </div>
          </div>
        ) : dashboardData ? (
          <>
            {/* Day Wise Counts */}
            {dashboardData.day_wise_counts && (
              <div className="card-glass shadow-md border border-gray-200">
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Day Wise Counts
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dashboardData.day_wise_counts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#ff7300" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Category and Sub-category Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Category Chart */}
              {dashboardData.categories && (
                <div className="card-glass shadow-md border border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-[#000099] mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                      Category Analysis
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={dashboardData.categories}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#000099" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Sub-category Chart */}
              {dashboardData.sub_categories && (
                <div className="card-glass shadow-md border border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-[#000099] mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                      Sub Category Analysis
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={dashboardData.sub_categories}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#000099" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* Three Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Fleet Reg Table */}
              {dashboardData.fleet_reg && (
                <div className="card-glass shadow-md border-2  border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                      Fleet Reg Counts
                    </h3>
                    <div className="overflow-y-scroll scrollbar-thick max-h-80">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-indigo-gradient text-white">
                          <tr>
                            <th className="border px-3 py-2 text-left">Fleet Reg</th>
                            <th className="border px-3 py-2 text-left">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardData.fleet_reg.map((item: any, idx: number) => (
                            <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="border px-3 py-2">{item.name}</td>
                              <td className="border px-3 py-2 font-semibold">{item.count}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Departure Chart */}
              {dashboardData.departure && (
                <div className="card-glass shadow-md border border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-[#82ca9d] mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-[#82ca9d] text-[#82ca9d] rounded-full"></span>
                      Departure Analysis
                    </h3>
                    <div className="overflow-y-auto max-h-80">
                      <ResponsiveContainer width="100%" height={Math.max(300, dashboardData.departure.length * 40)}>
                        <BarChart
                          data={dashboardData.departure}
                          layout="vertical"
                          margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
                          barSize={16}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" domain={[0, 'dataMax']} />
                          <YAxis dataKey="name" type="category" width={100} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#82ca9d" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              {/* Arrival Chart */}
              {dashboardData.arrival && (
                <div className="card-glass shadow-md border border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                      Arrival Analysis
                    </h3>
                    <div className="overflow-y-auto max-h-80">
                      <ResponsiveContainer width="100%" height={Math.max(300, dashboardData.arrival.length * 40)}>
                        <BarChart
                          data={dashboardData.arrival}
                          layout="vertical"
                          margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
                          barSize={16}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis type="number" domain={[0, 'dataMax']} />
                          <YAxis dataKey="name" type="category" width={100} />
                          <Tooltip />
                          <Bar dataKey="count" fill="#000099" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Comments Analysis */}
            {dashboardData.comments && dashboardData.comments["IFS comment 1"] && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {/* Charts for categories with subcategories */}
                {dashboardData.comments["IFS comment 1"]
                  .filter((item: any) => item.sub_categories.length > 0)
                  .map((item: any, idx: number) => (
                    <div key={idx} 
                    className="card-glass shadow-md border border-gray-200">
                      <div className="p-4">
                        <h3 className="text-[#000099] font-semibold text-[#000099] mb-4">{item.name}
                        <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                          <Pie
                           data={item.sub_categories} 
                           dataKey="count"
                           nameKey="name"
                           cx="50%"
                           cy="50%"
                           outerRadius={80}
                           labelLine={true}
                           minAngle={5}
                           >

                            {item.sub_categories.map((entry:any,index:number)=>(
                              <Cell
                              key={`cell-${index}`}
                              fill={piecolor2[index%piecolor2.length]}
                              />
                            ))}

                           </Pie>
                            
                            <Tooltip
                              content={({ active, payload }) => {
                                if (active && payload && payload.length > 0) {
                                  const { name, value } = payload[0];
                                  const total = item.sub_categories.reduce(
                                    (sum: number, item: any) => sum + item.count,
                                    0
                                  );
                                  const percent = ((value / total) * 100).toFixed(1);
                                  return (
                                    <div className="bg-white p-2 border border-gray-200 rounded shadow">
                                      {name}: {value} ({percent}%)
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                           <Legend/>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}

                {/* Table for categories without subcategories */}
                <div className="card-glass shadow-md border border-gray-200">
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Other Categories</h3>
                    <div className="overflow-y-auto max-h-96">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-indigo-gradient text-white">
                          <tr>
                            <th className="border px-3 py-2 text-left">Category</th>
                            <th className="border px-3 py-2 text-left">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardData.comments["IFS comment 1"]
                            .filter((item: any) => item.sub_categories.length === 0)
                            .sort((a: any, b: any) => b.count - a.count)
                            .map((item: any, idx: number) => (
                              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="border px-3 py-2">{item.name}</td>
                                <td className="border px-3 py-2 font-semibold">{item.count}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card-glass shadow-md border border-gray-200 p-8">
            <div className="text-center text-gray-500">No dashboard data available.</div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default FlightReports;
