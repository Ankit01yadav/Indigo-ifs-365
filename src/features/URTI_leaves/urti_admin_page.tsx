import React, { useState, useEffect } from "react";
import Layout from "../../components/Layout";

interface Attendance {
    name: string;
    date: string;
    base: string;
    leaveFrom: string;
    leaveTo: string;
    igiCode: string;
    status: "Pending" | "Approved" | "Rejected";
    comment: string;
}

const AdminUrtiPage: React.FC = () => {
    const [attendances, setAttendances] = useState<Attendance[]>([
        {
            name: "Ravi Kumar",
            date: "23-09-2025",
            base: "Delhi",
            leaveFrom: "20-09-2025",
            leaveTo: "23-09-2025",
            igiCode: "IGA001",
            status: "Pending",
            comment: "",
        },
        {
            name: "Anita Sharma",
            date: "22-09-2025",
            base: "Mumbai",
            leaveFrom: "21-09-2025",
            leaveTo: "22-09-2025",
            igiCode: "IGA002",
            status: "Pending",
            comment: "",
        },
        {
            name: "Mohit Verma",
            date: "21-09-2025",
            base: "Delhi",
            leaveFrom: "19-09-2025",
            leaveTo: "21-09-2025",
            igiCode: "IGA003",
            status: "Approved",
            comment: "",
        },
        {
            name: "Priya Singh",
            date: "20-09-2025",
            base: "Bangalore",
            leaveFrom: "18-09-2025",
            leaveTo: "20-09-2025",
            igiCode: "IGA004",
            status: "Rejected",
            comment: "",
        },
        {
            name: "Amit Patel",
            date: "19-09-2025",
            base: "Mumbai",
            leaveFrom: "17-09-2025",
            leaveTo: "19-09-2025",
            igiCode: "IGA005",
            status: "Pending",
            comment: "",
        },
        {
            name: "Sneha Reddy",
            date: "18-09-2025",
            base: "Hyderabad",
            leaveFrom: "16-09-2025",
            leaveTo: "18-09-2025",
            igiCode: "IGA006",
            status: "Approved",
            comment: "",
        },
        {
            name: "Rahul Mehra",
            date: "17-09-2025",
            base: "Delhi",
            leaveFrom: "15-09-2025",
            leaveTo: "17-09-2025",
            igiCode: "IGA007",
            status: "Pending",
            comment: "",
        },
        {
            name: "Neha Joshi",
            date: "16-09-2025",
            base: "Bangalore",
            leaveFrom: "14-09-2025",
            leaveTo: "16-09-2025",
            igiCode: "IGA008",
            status: "Rejected",
            comment: "",
        },
        {
            name: "Vikram Chauhan",
            date: "15-09-2025",
            base: "Mumbai",
            leaveFrom: "13-09-2025",
            leaveTo: "15-09-2025",
            igiCode: "IGA009",
            status: "Approved",
            comment: "",
        },
        {
            name: "Kavita Desai",
            date: "14-09-2025",
            base: "Ahmedabad",
            leaveFrom: "12-09-2025",
            leaveTo: "14-09-2025",
            igiCode: "IGA010",
            status: "Pending",
            comment: "",
        },
    ]);

    const [selectedBase, setSelectedBase] = useState("All");
    const [dateFilter, setDateFilter] = useState("All");
    const [customFromDate, setCustomFromDate] = useState("");
    const [customToDate, setCustomToDate] = useState("");
    const [statusFilter, setStatusFilter] = useState("Pending");
    const [searchKeyword, setSearchKeyword] = useState("");
    const [appliedFilters, setAppliedFilters] = useState({
        selectedBase: "All",
        dateFilter: "All",
        customFromDate: "",
        customToDate: "",
        statusFilter: "Pending",
        searchKeyword: "",
    });
    const [filteredAttendances, setFilteredAttendances] = useState(attendances);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => applyFiltersToData(), [appliedFilters]);
    useEffect(
        () =>
            setAppliedFilters((prev) => ({
                ...prev,
                searchKeyword,
            })),
        [searchKeyword]
    );

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/";
    };

    // Format date to dd/mm/yy
    const formatDateToDDMMYY = (dateString: string): string => {
        const [day, month, year] = dateString.split("-");
        const shortYear = year.slice(-2);
        return `${day}/${month}/${shortYear}`;
    };

    // Convert dd-mm-yyyy string to Date object
    const parseDate = (dateString: string): Date => {
        const [day, month, year] = dateString.split("-");
        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    };

    const handleApplyFilters = () => {
        setIsLoading(true);
        setAppliedFilters({
            selectedBase,
            dateFilter,
            customFromDate,
            customToDate,
            statusFilter,
            searchKeyword,
        });
        setTimeout(() => setIsLoading(false), 500);
    };

    const handleClearFilters = () => {
        setSelectedBase("All");
        setDateFilter("All");
        setCustomFromDate("");
        setCustomToDate("");
        setStatusFilter("Pending");
        setSearchKeyword("");
        setAppliedFilters({
            selectedBase: "All",
            dateFilter: "All",
            customFromDate: "",
            customToDate: "",
            statusFilter: "Pending",
            searchKeyword: "",
        });
    };

    const updateStatus = (index: number, newStatus: Attendance["status"]) => {
        const updated = [...filteredAttendances];
        updated[index].status = newStatus;
        setAttendances((prev) =>
            prev.map((entry) =>
                entry.name === updated[index].name &&
                    entry.date === updated[index].date
                    ? { ...entry, status: newStatus }
                    : entry
            )
        );
        setFilteredAttendances(updated);
    };

    const updateComment = (index: number, newComment: string) => {
        const updated = [...filteredAttendances];
        updated[index].comment = newComment;
        setAttendances((prev) =>
            prev.map((entry) =>
                entry.name === updated[index].name &&
                    entry.date === updated[index].date
                    ? { ...entry, comment: newComment }
                    : entry
            )
        );
        setFilteredAttendances(updated);
    };

    const applyFiltersToData = () => {
        const now = new Date();
        let from: Date | null = null;
        let to: Date | null = null;

        if (appliedFilters.dateFilter === "Last Week") {
            from = new Date(now);
            from.setDate(now.getDate() - 7);
        } else if (appliedFilters.dateFilter === "Last Month") {
            from = new Date(now);
            from.setMonth(now.getMonth() - 1);
        } else if (appliedFilters.dateFilter === "Last 30 Days") {
            from = new Date(now);
            from.setDate(now.getDate() - 30);
        } else if (appliedFilters.dateFilter === "Custom") {
            from = appliedFilters.customFromDate
                ? new Date(appliedFilters.customFromDate)
                : null;
            to = appliedFilters.customToDate
                ? new Date(appliedFilters.customToDate)
                : null;
        }

        const keyword = appliedFilters.searchKeyword.trim().toLowerCase();

        const filtered = attendances.filter((entry) => {
            const entryDate = parseDate(entry.date);
            const matchesBase =
                appliedFilters.selectedBase === "All" ||
                entry.base === appliedFilters.selectedBase;
            const matchesStatus =
                appliedFilters.statusFilter === "All" ||
                entry.status === appliedFilters.statusFilter;
            const matchesFrom = !from || entryDate >= from;
            const matchesTo = !to || entryDate <= to;
            const matchesKeyword =
                !keyword ||
                entry.name.toLowerCase().includes(keyword) ||
                entry.igiCode.toLowerCase().includes(keyword);

            return (
                matchesBase &&
                matchesStatus &&
                matchesFrom &&
                matchesTo &&
                matchesKeyword
            );
        });

        setFilteredAttendances(filtered);
    };

    // Check if comment should be locked (status is not Pending)
    const isCommentLocked = (status: Attendance["status"]) => {
        return status !== "Pending";
    };

    // Custom colors matching your UI
    const oliveFrom = "rgb(139,170,21)";
    const oliveTo = "rgb(111,134,18)";
    const orangeFrom = "rgb(224,107,20)";
    const orangeTo = "rgb(181,84,15)";

    const getBadgeClasses = (status: Attendance["status"]) => {
        const base =
            "inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border transition-all duration-200";

        if (status === "Approved")
            return `${base} bg-[${oliveFrom.replace(
                / /g,
                ""
            )}]/10 text-[${oliveFrom.replace(
                / /g,
                ""
            )}] border-[${oliveFrom.replace(/ /g, "")}]/40`;

        if (status === "Rejected")
            return `${base} bg-[${orangeFrom.replace(
                / /g,
                ""
            )}]/10 text-[${orangeFrom.replace(
                / /g,
                ""
            )}] border-[${orangeFrom.replace(/ /g, "")}]/40`;

        return `${base} bg-amber-100 text-amber-800 border border-amber-200`;
    };

    return (
        <Layout userRole="Admin" onLogout={handleLogout}>
            <div className="transparent">
                <div className="max-w-7xl mx-auto space-y-6">
                   {/* Header Card */}
                    <div className="card-glass shadow-indigo border border-indigo-100">
                        <div className="p-4">
                            <h1 className="text-2xl md:text-3xl font-bold text-[#000099] mb-2">
                                URTI Leave Management
                            </h1>
                            <p className="text-gray-600">Manage and review URTI leave requests</p>
                        </div>
                    </div>

                    {/* Search with gradient border */}
                    <div className="relative animate-fade-in-up animate-stagger-1">
                        <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
                            <div className="relative">
                                <input
                                    value={searchKeyword}
                                    onChange={(e) => setSearchKeyword(e.target.value)}
                                    placeholder="Search by IGA code or employee name"
                                    className="w-full pr-32 pl-14 py-3 text-sm text-black bg-white rounded-full focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Filters + Stats using your glass utility */}
                    <div className="flex flex-wrap items-end gap-3 lg:gap-4 glass rounded-2xl shadow-indigo animate-fade-in-up animate-stagger-2">
                        {/* filters */}
                        <div className="flex flex-wrap items-end gap-3">
                            <div className="w-36">
                                <label className="block text-xs font-medium text-indigo-primary mb-1">
                                    Base
                                </label>
                                <select
                                    value={selectedBase}
                                    onChange={(e) => setSelectedBase(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-indigo-primary/30 rounded-lg text-sm focus:ring-indigo-primary/50 focus:border-indigo-primary"
                                >
                                    <option value="All">All Bases</option>
                                    <option value="Delhi">Delhi</option>
                                    <option value="Mumbai">Mumbai</option>
                                    <option value="Bangalore">Bangalore</option>
                                    <option value="Hyderabad">Hyderabad</option>
                                    <option value="Ahmedabad">Ahmedabad</option>
                                </select>
                            </div>
                            <div className="w-36">
                                <label className="block text-xs font-medium text-indigo-primary mb-1">
                                    Date
                                </label>
                                <select
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-indigo-primary/30 rounded-lg text-sm focus:ring-indigo-primary/50 focus:border-indigo-primary"
                                >
                                    <option value="All">All Dates</option>
                                    <option value="Last Week">Last Week</option>
                                    <option value="Last Month">Last Month</option>
                                    <option value="Last 30 Days">Last 30 Days</option>
                                    <option value="Custom">Custom</option>
                                </select>
                            </div>
                            <div className="w-32">
                                <label className="block text-xs font-medium text-indigo-primary mb-1">
                                    Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-indigo-primary/30 rounded-lg text-sm focus:ring-indigo-primary/50 focus:border-indigo-primary"
                                >
                                    <option value="All">All Status</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>
                            <button
                                onClick={handleApplyFilters}
                                disabled={isLoading}
                                className="btn-indigo disabled:opacity-50"
                            >
                                {isLoading ? "Applying…" : "Apply Filters"}
                            </button>
                            <button
                                onClick={handleClearFilters}
                                className="h-10 px-4 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
                            >
                                Clear All
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-3 ml-auto">
                            <div className="min-w-[80px] rounded-xl border-2 border-indigo-primary/20 bg-white/90 py-1.5 px-3 text-center">
                                <div className="text-xs font-bold text-amber-600">Pending</div>
                                <div className="text-lg font-extrabold text-amber-600">
                                    {attendances.filter((a) => a.status === "Pending").length}
                                </div>
                            </div>
                            <div className="min-w-[80px] rounded-xl border-2 border-indigo-primary/20 bg-white/90 py-1.5 px-3 text-center">
                                <div className="text-xs font-bold" style={{ color: oliveFrom }}>
                                    Approved
                                </div>
                                <div
                                    className="text-lg font-extrabold"
                                    style={{ color: oliveFrom }}
                                >
                                    {attendances.filter((a) => a.status === "Approved").length}
                                </div>
                            </div>
                            <div className="min-w-[80px] rounded-xl border-2 border-indigo-primary/20 bg-white/90 py-1.5 px-3 text-center">
                                <div
                                    className="text-xs font-bold"
                                    style={{ color: orangeFrom }}
                                >
                                    Rejected
                                </div>
                                <div
                                    className="text-lg font-extrabold"
                                    style={{ color: orangeFrom }}
                                >
                                    {attendances.filter((a) => a.status === "Rejected").length}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Custom date range */}
                    {dateFilter === "Custom" && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 card-glass animate-slide-down">
                            <div>
                                <label className="block text-xs font-medium text-indigo-primary mb-1">
                                    From
                                </label>
                                <input
                                    type="date"
                                    value={customFromDate}
                                    onChange={(e) => setCustomFromDate(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-indigo-primary/30 rounded-lg text-sm focus:ring-indigo-primary/50 focus:border-indigo-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-indigo-primary mb-1">
                                    To
                                </label>
                                <input
                                    type="date"
                                    value={customToDate}
                                    onChange={(e) => setCustomToDate(e.target.value)}
                                    className="w-full px-3 py-2 border-2 border-indigo-primary/30 rounded-lg text-sm focus:ring-indigo-primary/50 focus:border-indigo-primary"
                                />
                            </div>
                        </div>
                    )}

                    {/* Table using your glass utility */}
                    <div className="glass rounded-2xl shadow-indigo-lg overflow-hidden animate-fade-in-up animate-stagger-3">
                        <div className="overflow-x-auto scrollbar-thin">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-indigo-gradient text-white">
                                        {[
                                            "IGA Code",
                                            "Employee",
                                            "Date Applied",
                                            "Base",
                                            "Leave Period",
                                            "Status",
                                            "Comment",
                                            "Actions",
                                        ].map((h) => (
                                            <th key={h} className="px-6 py-4 text-left font-semibold">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-indigo-primary/10">
                                    {filteredAttendances.map((e, idx) => (
                                        <tr key={idx} className="hover:bg-indigo-primary/5 transition-colors animate-fade-in-up" 
                                            style={{animationDelay: `${idx * 50}ms`}}>
                                            <td className="px-6 py-3">
                                                <span className="font-mono text-sm bg-indigo-primary/10 text-indigo-primary px-2 py-1 rounded-md border border-indigo-primary/20">
                                                    {e.igiCode}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3">{e.name}</td>
                                            <td className="px-6 py-3 font-mono text-sm text-gray-600">
                                                {formatDateToDDMMYY(e.date)}
                                            </td>
                                            <td className="px-6 py-3">
                                                <div>
                                                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-primary/10 text-indigo-primary border border-indigo-primary/20">
                                                        {e.base}
                                                    </span>
                                                    <div className="text-xs text-gray-600 mt-1">
                                                        {e.name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-3 font-mono text-sm text-gray-600">
                                                {formatDateToDDMMYY(e.leaveFrom)} to{" "}
                                                {formatDateToDDMMYY(e.leaveTo)}
                                            </td>
                                            <td className="px-6 py-3">
                                                <span className={getBadgeClasses(e.status)}>
                                                    {e.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3">
                                                <input
                                                    value={e.comment}
                                                    onChange={(ev) => updateComment(idx, ev.target.value)}
                                                    disabled={isCommentLocked(e.status)}
                                                    className={`w-full px-3 py-2 border-2 rounded-lg text-sm transition-all ${isCommentLocked(e.status)
                                                        ? "bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed"
                                                        : "border-indigo-primary/20 focus:ring-indigo-primary/50 focus:border-indigo-primary bg-white"
                                                        }`}
                                                    placeholder={
                                                        isCommentLocked(e.status)
                                                            ? "Comment locked"
                                                            : "Add comment…"
                                                    }
                                                />
                                            </td>
                                            <td className="px-6 py-3">
                                                <div className="flex gap-2 justify-center">
                                                    <button
                                                        onClick={() => updateStatus(idx, "Approved")}
                                                        disabled={e.status === "Approved"}
                                                        style={{
                                                            backgroundImage: `linear-gradient(to right,${oliveFrom},${oliveTo})`,
                                                        }}
                                                        className="px-4 py-1.5 text-xs font-medium text-white rounded-lg disabled:opacity-50 hover:brightness-110 transition-all animate-scale-hover"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => updateStatus(idx, "Rejected")}
                                                        disabled={e.status === "Rejected"}
                                                        style={{
                                                            backgroundImage: `linear-gradient(to right,${orangeFrom},${orangeTo})`,
                                                        }}
                                                        className="px-4 py-1.5 text-xs font-medium text-white rounded-lg disabled:opacity-50 hover:brightness-110 transition-all animate-scale-hover"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {!filteredAttendances.length && (
                                <div className="py-10 text-center text-indigo-primary/70 animate-fade-in-up">
                                    No records found
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default AdminUrtiPage;
