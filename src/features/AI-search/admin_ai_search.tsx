import React, { useState } from "react";
import { Search, Sparkles, BarChart3, TrendingUp, Brain, Zap } from "lucide-react";
import Layout from "../../components/Layout";
import DynamicChart from "./DynamicChart";

interface InsightPayLoad {
    question: string;
}

const AISearch: React.FC = () => {
    const [query, setQuery] = useState("");
    const [jsonData, setJsonData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [quickTxt, setQuickTxt] = useState("");

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/";
    };

    const quickChips = [
        {
            label: "How many flight reports per day",
            icon: <BarChart3 className="w-4 h-4" />,
            color: "from-sky-200 to-sky-300"
        },
        {
            label: "Top reported issues",
            icon: <TrendingUp className="w-4 h-4" />,
            color: "from-sky-200 to-sky-300"
        },
        {
            label: "Most issues in which sector",
            icon: <Search className="w-4 h-4" />,
            color: "from-sky-200 to-sky-300"
        },
    ];



    const handleSearch = async (e: React.FormEvent, quicktxt = "") => {
        e.preventDefault();
        const searchQuery = quicktxt || query.trim();

        if (!searchQuery) return;

        setLoading(true);
        try {
            const payload: InsightPayLoad = {
                question: searchQuery,
            };

            const response = await fetch(
                `${(window as any).IFS_365_API_URL}/api/getFlightReportInsights`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log(data);
            setJsonData(data);
        } catch (error) {
            console.error("Error fetching ReportInsight data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleQuickChipClick = (event: React.MouseEvent, label: string) => {
        setQuickTxt(label);
        setQuery(label);
        handleSearch(event as any, label);
    };

    return (
        <Layout userRole="Crew" onLogout={handleLogout}>
            <div className="space-y-6">
                {/* Header Card */}
                <div className="card-glass shadow-indigo border border-indigo-100">
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                                <Brain className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                                    AI-Powered Analytics
                                    <Sparkles className="w-6 h-6 text-yellow-500" />
                                </h1>
                                <p className="text-gray-600">
                                    Ask questions and get instant insights from your data
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
                    <div className="p-6">
                        <form onSubmit={handleSearch} className="relative w-full">
                            <div
                                className={`p-[3px] rounded-full bg-gradient-to-r from-[#000099] to-indigo-600 transition-all duration-300 ${query.trim() !== "" ? "animate-glow-shine" : ""
                                    }`}
                                style={{
                                    boxShadow: query.trim() !== "" ? "0 0 12px 4px rgba(0, 0, 153, 0.4)" : "0 0 8px 2px rgba(0, 0, 153, 0.2)",
                                }}
                            >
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

                        {/* Quick Action Chips stay the same */}
                        <div className="mt-6">
                            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-indigo-primary" />
                                Quick Questions
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                {quickChips.map((item, index) => (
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

                {/* like google bar */}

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
                                {quickChips.map((item, index) => (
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
                    <div className="card-glass shadow-md border border-indigo-200 animate-fade-in-up">
                        <div className="p-8">
                            <div className="flex flex-col items-center justify-center text-center">
                                <div className="relative mb-4">
                                    <div className="w-16 h-16 border-4 border-indigo-200 rounded-full animate-spin"></div>
                                    <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 rounded-full animate-spin border-t-transparent"></div>
                                    <Brain className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-indigo-600" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-lg font-semibold text-gray-900">AI is analyzing your data</h3>
                                    <p className="text-gray-600 text-sm">
                                        Please wait while I process your query and generate insights...
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* New Chart */}
                    {jsonData && (
                        <div className="card-glass shadow-md border border-green-200 animate-fade-in-up">
                            <div className="p-4">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm font-semibold text-green-700">Latest Analysis</span>
                                    <div className="ml-auto">
                                        <div className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                            New
                                        </div>
                                    </div>
                                </div>
                                <DynamicChart jsonData={jsonData} query={query || quickTxt} type={"new"} />
                            </div>
                        </div>
                    )}

                    {/* Previous Charts */}
                    {(() => {
                        const existing = localStorage.getItem("dashboardCharts");
                        const charts = existing ? JSON.parse(existing) : [];
                        return charts.slice().reverse().map((item: any, key: number) => (
                            <div key={key} className={`card-glass shadow-md border border-gray-200 animate-fade-in-up animate-stagger-${key + 1}`}>
                                <div className="p-4">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                                        <span className="text-sm font-semibold text-gray-600">Previous Analysis</span>
                                        <div className="ml-auto">
                                            <div className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                                                Saved
                                            </div>
                                        </div>
                                    </div>
                                    <DynamicChart jsonData={item.jsonData} query={item.query} type={"added"} />
                                </div>
                            </div>
                        ));
                    })()}
                </div>

                {/* Empty State */}
                {!jsonData && !loading && (
                    <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
                        <div className="p-12">
                            <div className="text-center">
                                <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Brain className="w-10 h-10 text-indigo-500" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                    Ready to analyze your data
                                </h3>
                                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                    Ask me any question about your flight reports and I'll generate instant insights and visualizations for you.
                                </p>

                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AISearch;
