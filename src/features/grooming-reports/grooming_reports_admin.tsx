import React, { useEffect, useState } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, Line, LineChart
} from 'recharts';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Search } from 'lucide-react';
import { Zap } from 'lucide-react';
import Layout from "../../components/Layout";

type ChartDataItem = {
  name: string;
  value: number;
};

type DailyDataItem = {
  date: string;
  Compliance: number;
  NonCompliance: number;
};

type CrewData = {
  crewId: string;
  crewName: string;
  avgScore: number;
};

type ReportData = {
  crewId: string;
  crewName: string;
  takenAt: string;
  status: string;
};

const Grooming: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [query, setQuery] = useState("");
  const [categoryData, setCategoryData] = useState<ChartDataItem[]>([]);
  const [chartData, setChartData] = useState<ChartDataItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dailyData, setDailyData] = useState<DailyDataItem[]>([]);
  const [allGrooomingdata, setAllGroomingData] = useState<ReportData[]>([]);
  const [rawData, setRawData] = useState<any>(null);
  const [groomedTableData, setGroomedTableData] = useState<CrewData[]>([]);
  const [nonGroomedTableData, setNonGroomedTableData] = useState<CrewData[]>([]);

  const [selectedFilter, setSelectedFilter] = useState("last7Days");
  const [customStart, setCustomStart] = useState<Date | null>(null);
  const [customEnd, setCustomEnd] = useState<Date | null>(null);

  const API_URL = `${(window as any).IFS_365_GROOMING_URL}/v1/insights`;

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const fetchAllDataOnce = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      console.log("dataaa", data);
      setRawData(data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const processChartData = (data: any) => {
    const dailyData = data.trends.daily;
    const totalCompliant = dailyData.reduce((sum: number, item: any) => sum + item.compliant, 0);
    const totalNonCompliant = dailyData.reduce((sum: number, item: any) => sum + item.nonCompliant, 0);

    setChartData([
      { name: "Compliant", value: totalCompliant },
      { name: "Non-Compliant", value: totalNonCompliant }
    ]);
  };

  const processCategoryReport = (data: any) => {
    const formattedData = data.categories
      .map((item: any) => ({
        name: item.category,
        value: item.nonCompliantCount,
      }))
      .slice(0, 5);
    setCategoryData(formattedData);
  };

  const processDateWiseChartData = (data: any) => {
    const linechartData = data.trends.daily.map((item: any) => ({
      date: item.date,
      Compliance: item.compliant,
      NonCompliance: item.nonCompliant
    }));
    setDailyData(linechartData);
  };

  const processAllGroomingData = (data: any) => {
    const allData = data.recentTests.items.map((item: any) => ({
      crewId: item.crewId,
      crewName: item.crewName,
      takenAt: new Date(item.takenAt).toLocaleString(),
      status: item.status
    }));
    setAllGroomingData(allData);
  };

  const processCrewDataOnce = (data: any) => {
    const groomed = data?.top?.groomed || [];
    const nonGroomed = data?.top?.nonGroomed || [];

    const groomedFormatted = groomed.map((item: any) => ({
      crewId: item.crewId,
      crewName: item.crewName,
      avgScore: item.avgScore,
    }));

    const nonGroomedFormatted = nonGroomed.map((item: any) => ({
      crewId: item.crewId,
      crewName: item.crewName,
      avgScore: item.avgScore,
    }));

    setGroomedTableData(groomedFormatted);
    setNonGroomedTableData(nonGroomedFormatted);
  };

  const fetchFilteredData = async () => {
    const url = API_URL;
    let queryParams = "";

    if (selectedFilter === "last2weeks") {
      queryParams = "?days=14";
    } else if (selectedFilter === "lastMonth") {
      queryParams = "?days=30";
    } else if (selectedFilter === "custom" && customStart && customEnd) {
      queryParams = `?dateFrom=${customStart.toISOString().split("T")[0]}&dateTo=${customEnd.toISOString().split("T")[0]}`;
    } else {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${url}${queryParams}`);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setRawData(data);
    } catch (error) {
      console.error("Error fetching filtered data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllDataOnce();
  }, []);

  useEffect(() => {
    if (rawData) {
      processChartData(rawData);
      processCategoryReport(rawData);
      processDateWiseChartData(rawData);
      processAllGroomingData(rawData);
      processCrewDataOnce(rawData);
    }
  }, [rawData]);

  useEffect(() => {
    if (selectedFilter === "") return;

    if (selectedFilter === "custom") {
      if (customStart && customEnd) {
        fetchFilteredData();
      }
    } else {
      fetchFilteredData();
    }
  }, [selectedFilter, customStart, customEnd]);

  const pieColors1 = ["#000099", "#cb2229"];
  const piecolor2 = [
    "#0088FE", "#cb2229", "#FFBB28", "#FF8042",
    "#A28EFF", "#FF6699", "#33CCFF", "#cb2229"
  ];



  const getApprovalColor = (status: string): string =>
    status === 'COMPLIANT'
      ? 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium'
      : 'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium';

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="space-y-4">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>

                <div>
                  <h1 className="text-xl font-bold text-gray-900 mb-1">
                    Grooming Reports
                  </h1>
                  <p className="text-sm text-gray-600">
                    Review and manage grooming reports with AI insights
                  </p>
                </div>
              </div>

              {/* Filter Controls */}
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-sm"
                >
                  <option value="last7Days">Last 7 Days</option>
                  <option value="last2weeks">Last 2 Weeks</option>
                  <option value="lastMonth">Last Month</option>
                  <option value="custom">Custom Date Range</option>
                </select>

                {selectedFilter === "custom" && (
                  <div className="flex gap-2">
                    <DatePicker
                      selected={customStart}
                      onChange={(date: Date | null) => setCustomStart(date)}
                      selectsStart
                      startDate={customStart}
                      endDate={customEnd}
                      placeholderText="Start Date"
                      className="px-2 py-1 border border-gray-300 rounded-lg text-sm"
                      dateFormat="yyyy-MM-dd"
                    />
                    <DatePicker
                      selected={customEnd}
                      onChange={(date: Date | null) => setCustomEnd(date)}
                      selectsEnd
                      startDate={customStart}
                      endDate={customEnd}
                      placeholderText="End Date"
                      className="px-2 py-1 border border-gray-300 rounded-lg text-sm"
                      dateFormat="yyyy-MM-dd"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* AI Search Bar */}
        <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
          <div className="relative bg-white rounded-full">
            <input
              type="text"
              placeholder="Ask Anything with AI mode..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-4 pr-32 py-3 text-sm bg-transparent rounded-full focus:outline-none"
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

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Compliant Status Chart */}
          <div className="card-glass shadow-md border border-indigo-200">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-primary rounded-full"></span>
                Compliant Status
              </h3>

              {loading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={60}
                      
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors1[index]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Report by Categories Chart */}
          <div className="card-glass shadow-md border border-indigo-200">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
                Report by Categories
              </h3>

              {loading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={60}
                      
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={piecolor2[index % piecolor2.length]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Line Chart */}
        <div className="card-glass shadow-md border border-indigo-200">
          <div className="p-4">
            <h3 className="text-lg font-semibold text-indigo-primary mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-primary rounded-full"></span>
              Report Summary by Date
            </h3>

            {loading ? (
              <div className="flex items-center justify-center h-72">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Compliance"
                    stroke="#000099"
                    name="Compliance"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="NonCompliance"
                    stroke="#cb2229"
                    name="Non Compliance"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Crew Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top 5 Compliant Crew */}
          <div className="card-glass shadow-md border border-green-200">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-[#000099] mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-primary rounded-full"></span>
                Top 5 Compliant Crew Members
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-indigo-gradient text-white">
                      <th className="px-3 py-2 text-left">IGA Code</th>
                      <th className="px-3 py-2 text-left">Crew Name</th>
                      <th className="px-3 py-2 text-left">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groomedTableData.map((crew, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="px-3 py-2 font-mono text-xs">{crew.crewId}</td>
                        <td className="px-3 py-2">{crew.crewName}</td>
                        <td className="px-3 py-2">{crew.avgScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Top 5 Non-Compliant Crew */}
          <div className="card-glass shadow-md border border-red-200">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-[#000099] mb-4 flex items-center gap-2">
                <span className="w-2 h-2 bg-indigo-primary rounded-full"></span>
                Top 5 Non Compliant Crew Members
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-indigo-gradient text-white">
                      <th className="px-3 py-2 text-left">IGA Code</th>
                      <th className="px-3 py-2 text-left">Crew Name</th>
                      <th className="px-3 py-2 text-left">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nonGroomedTableData.map((crew, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="px-3 py-2 font-mono text-xs">{crew.crewId}</td>
                        <td className="px-3 py-2">{crew.crewName}</td>
                        <td className="px-3 py-2">{crew.avgScore}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="card-glass shadow-md border border-gray-200">
          <div className="p-4">
            <h3 className="text-lg font-semibold text-[#000099] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 bg-[#000099] rounded-full"></span>
              Recent Reports Table
            </h3>

            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by IGA/name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full">
                <thead>
                  <tr className="bg-indigo-gradient text-white">
                    <th className="px-4 py-3 text-left font-semibold text-sm">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">IGA Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-sm">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allGrooomingdata.map((report, index) => (
                    <tr key={index} className="bg-white hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-4 py-3 text-sm">
                        {new Date(report.takenAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono">{report.crewId}</td>
                      <td className="px-4 py-3 text-sm">{report.crewName}</td>
                      <td className="px-4 py-3">
                        <span className={getApprovalColor(report.status)}>
                          {report.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Grooming;
