import { useState, useMemo, useEffect } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  CircleAlert,
  TriangleAlert,
  ClockAlert,
  ShieldX,
  BookX,
  Download,
  Filter
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import { Checkbox } from "../ui/checkbox";
import { set } from "react-datepicker/dist/date_utils";

// ===== TYPES =====
interface AEPDocument {
  iga: string;
  name: string;
  email: string;
  phone: string;
  aep_expiry_date: string;
  expiryDate?: string;
  daysLeft?: number;
  status?: "Active" | "Expiring Soon" | "Expired";
  base: string;
}

interface ExpiryCounts {
  expiring_within_1_month?: number;
  expiring_within_3_months?: number;
  expiring_within_7_months?: number;
  expired?: number;
  missing?: number;
}

interface SummaryCardData {
  label: string;
  count: number;
  icon: any;
  color: string;
  value: string;
  bgColor?: string;
}

interface StatusCardData {
  title: string;
  count: number;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
  borderColor: string;
  bgGradient?: string;
}

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

type SortDirection = "asc" | "desc";
type SortColumn = keyof AEPDocument;

interface AEPManagementProps {
  data: AEPDocument[];
  counts: ExpiryCounts;
}

// Extend the Window interface to include IFS_365_API_URL
declare global {
  interface Window {
    IFS_365_API_URL: string;
  }
}

// ===== UTILITY FUNCTIONS =====
const formatDate = (dateString: string): string => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  return date.toLocaleDateString('en-GB');
};

const callPhone = (phone: string): void => {
  const phoneNumber = phone.replace(/[^0-9]/g, "");
  const telLink = `tel:${phoneNumber}`;
  window.open(telLink, "_blank");
};

const getStatusColor = (status: string): string => {
  switch (status) {
    case "Active":
      return "status-badge bg-green-100 text-green-800";
    case "Expiring Soon":
      return "status-badge bg-yellow-100 text-yellow-800";
    case "Expired":
      return "status-badge bg-red-100 text-red-800";
    default:
      return "status-badge bg-gray-100 text-gray-800";
  }
};

const getDaysLeftColor = (daysLeft: number): string => {
  if (daysLeft <= 0) return "text-red-600 font-semibold";
  if (daysLeft <= 90) return "text-yellow-600 font-semibold";
  return "text-green-600 font-semibold";
};

const formatDaysLeft = (daysLeft: number): string => {
  return daysLeft < 0
    ? `${Math.abs(daysLeft)} days ago`
    : `${daysLeft} days`;
};

// ===== REUSABLE UI COMPONENTS =====

// StatusCards Component
const StatusCards: React.FC<{
  cards: StatusCardData[];
  isLoading?: boolean;
}> = ({ cards, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="bg-white p-4 rounded-lg border border-gray-200 animate-pulse"
          >
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-200 rounded mr-3"></div>
              <div>
                <div className="w-20 h-4 bg-gray-200 rounded mb-2"></div>
                <div className="w-8 h-6 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`p-4 rounded-lg border-l-4 ${card.bgColor} ${card.borderColor} shadow-sm hover:shadow-md transition-shadow duration-200`}
        >
          <div className="flex items-center">
            <div className={`mr-3 ${card.textColor}`}>
              {card.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{card.title}</p>
              <p className={`text-2xl font-bold ${card.textColor}`}>{card.count}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// ===== MAIN COMPONENT =====
const AEPManagement: React.FC<AEPManagementProps> = ({ data, counts }) => {
  // ===== STATE =====
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [baseFilter, setBaseFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const itemsPerPage = 10;
  const [allAEPData, setAllAEPData] = useState<AEPDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [dataLoaded, setDataLoaded] = useState(false);
  const [results, setResults] = useState<AEPDocument[]>([]);
  const [loads, setLoads] = useState(false);
  const [rangeval, setRangeval] = useState("20");
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Sorting state
  const [sortColumn, setSortColumn] = useState<SortColumn>("daysLeft");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const [datasorted ,setDatasorted]= useState<AEPDocument[]>(allAEPData);
   const [resultData ,setResultData]= useState<AEPDocument[]>(results);

  // ===== TRANSFORM DATA FUNCTION =====
  const transformAEPData = (inputData: any[]): AEPDocument[] => {
    return inputData.map((item) => {
      const today = new Date();
      const expiryDate = new Date(item.aep_expiry_date);
      const daysLeft = Math.ceil(
        (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      let status: "Active" | "Expiring Soon" | "Expired" = "Active";
      if (daysLeft <= 90 && daysLeft > 0) status = "Expiring Soon";
      else if (daysLeft <= 0) status = "Expired";

      return {
        iga: item.id ?? item.iga,
        name: item.name,
        email: item.email,
        phone: item.phone,
        aep_expiry_date: item.aep_expiry_date,
        expiryDate: item.aep_expiry_date,
        daysLeft: daysLeft,
        status: status,
        base: item.base
      };
    });
  };

  // ===== EFFECTS =====
  useEffect(() => {

    const delayDebounce = setTimeout(() => {
      // fetchSearch("0");
      if (query.trim() !== "") {
        fetchSearch(query);
      } else {
        setResults([]);
        setResultData([]);
      }
    }, 1200);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // ===== API FUNCTIONS =====
  const fetchSearch = async (searchTerm: string) => {
    setLoads(true);
    console.log("Hoî", searchTerm);
    try {
      const response = await fetch(
        `${window.IFS_365_API_URL}/top_expiring?search=${encodeURIComponent(searchTerm)}`
      );
      const data = await response.json();
      console.log(data)
      setResults(transformAEPData(data.AEP));
      setResultData(transformAEPData(data.AEP));
    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setLoads(false);
    }
  };

  const handleCardClick = async (range: string) => {
    try {
      setQuery("");
      setLoads(true);
      setTableLoading(true);
      setRangeval(range);

      const res = await fetch(
        `${window.IFS_365_API_URL}/expiring_counts?query=${range}&doc=AEP`
      );
      const responseData = await res.json();
      const transformed = transformAEPData(responseData.AEP);

      setAllAEPData(transformed);
      setDatasorted(transformed);
    } catch (error) {
      console.error(`Failed to fetch AEP data for ${range} month(s):`, error);
    } finally {
      setLoads(false);
      setTableLoading(false);
    }
  };

  const handleDownloadCSV = async (range: string) => {
    setIsExporting(true);
    try {
      const response = await fetch(
        `${window.IFS_365_API_URL}/expiring_csv?query=${range}&doc=AEP`
      );

      if (!response.ok) throw new Error("Failed to download CSV");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "expiring_aep_data.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading CSV:", error);
    } finally {
      setIsExporting(false);
    }
  };

  // ===== SORTING LOGIC =====

  const sortedData = useMemo(() => {
    const toNumber = (v: unknown): number => {
      if (v === null || v === undefined || v === "")
        return Number.POSITIVE_INFINITY; // push missing to bottom
      const n = Number(v);
      return Number.isNaN(n) ? Number.POSITIVE_INFINITY : n;
    };

    const toDate = (v: unknown): number => {
      if (!v) return Number.POSITIVE_INFINITY;
      const t = new Date(String(v)).getTime();
      return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
    };

    const toStringL = (v: unknown): string =>
      (v ?? "").toString().toLowerCase();

    const cmp = (a: AEPDocument, b: AEPDocument): number => {
      let x: number | string;
      let y: number | string;

      switch (sortColumn) {
        case "daysLeft":
          x = toNumber(a.daysLeft);
          y = toNumber(b.daysLeft);
          break;
        case "aep_expiry_date":
          x = toDate(a.aep_expiry_date);
          y = toDate(b.aep_expiry_date);
          break;
        case "name":
        case "iga":
        case "status":
        case "email":
        case "phone":
          x = toStringL(a[sortColumn]);
          y = toStringL(b[sortColumn]);
          break;
        default:
          // Fallback: try string compare
          x = toStringL(a[sortColumn]);
          y = toStringL(b[sortColumn]);
      }

      if (x === y) return 0;
      const res = x < y ? -1 : 1;
      return sortDirection === "asc" ? res : -res;
    };

    // Stable sort: decorate with original index
    return datasorted
      .map((row, idx) => ({ row, idx }))
      .sort((a, b) => {
        const res = cmp(a.row, b.row);
        return res !== 0 ? res : a.idx - b.idx; // tie-breaker by original index
      })
      .map(({ row }) => row);
  }, [datasorted, sortColumn, sortDirection]);

  const sortedResults = useMemo(() => {
    const toNumber = (v: unknown): number => {
      if (v === null || v === undefined || v === "")
        return Number.POSITIVE_INFINITY; // push missing to bottom
      const n = Number(v);
      return Number.isNaN(n) ? Number.POSITIVE_INFINITY : n;
    };

    const toDate = (v: unknown): number => {
      if (!v) return Number.POSITIVE_INFINITY;
      const t = new Date(String(v)).getTime();
      return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
    };

    const toStringL = (v: unknown): string =>
      (v ?? "").toString().toLowerCase();

    const cmp = (a: AEPDocument, b: AEPDocument): number => {
      let x: number | string;
      let y: number | string;

      switch (sortColumn) {
        case "daysLeft":
          x = toNumber(a.daysLeft);
          y = toNumber(b.daysLeft);
          break;
        case "aep_expiry_date":
          x = toDate(a.aep_expiry_date);
          y = toDate(b.aep_expiry_date);
          break;
        case "name":
        case "iga":
        case "status":
        case "email":
        case "phone":
          x = toStringL(a[sortColumn]);
          y = toStringL(b[sortColumn]);
          break;
        default:
          // Fallback: try string compare
          x = toStringL(a[sortColumn]);
          y = toStringL(b[sortColumn]);
      }

      if (x === y) return 0;
      const res = x < y ? -1 : 1;
      return sortDirection === "asc" ? res : -res;
    };

    // Stable sort: decorate with original index
    return resultData
      .map((row, idx) => ({ row, idx }))
      .sort((a, b) => {
        const res = cmp(a.row, b.row);
        return res !== 0 ? res : a.idx - b.idx; // tie-breaker by original index
      })
      .map(({ row }) => row);
  }, [resultData, sortColumn, sortDirection]);




  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  // ===== UI HELPER FUNCTIONS =====
  const getTableTitle = () => {
    if (query) return `Search results for '${query}'`;

    const titles: Record<string, string> = {
      "20": "AEP Documents Recent Expires",
      "1": "Documents Expiring in 1 Month",
      "3": "Documents Expiring in 3 Months",
      "7": "Documents Expiring in 7 Months",
      "expired": "Documents Expired",
      "missing": "No AEPs"
    };

    return titles[rangeval] || "AEP Documents";
  };

  // Create status cards data
  const createStatusCards = (expiryCounts: ExpiryCounts): StatusCardData[] => [
    {
      title: "Expiring Soon (1M)",
      count: expiryCounts.expiring_within_1_month || 0,
      icon: <CircleAlert size={24} />,
      bgColor: "bg-red-50",
      textColor: "text-red-600",
      borderColor: "border-red-500"
    },
    {
      title: "Expiring Soon (3M)",
      count: expiryCounts.expiring_within_3_months || 0,
      icon: <TriangleAlert size={24} />,
      bgColor: "bg-orange-50",
      textColor: "text-orange-600",
      borderColor: "border-orange-500"
    },
    {
      title: "Expiring Soon (7M)",
      count: expiryCounts.expiring_within_7_months || 0,
      icon: <ClockAlert size={24} />,
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600",
      borderColor: "border-yellow-500"
    },
    {
      title: "Expired",
      count: expiryCounts.expired || 0,
      icon: <ShieldX size={24} />,
      bgColor: "bg-gray-50",
      textColor: "text-gray-600",
      borderColor: "border-gray-500"
    },
    {
      title: "Missing",
      count: expiryCounts.missing || 0,
      icon: <BookX size={24} />,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      borderColor: "border-blue-500"
    }
  ];

  // ===== SUB-COMPONENTS =====

  // Sort Button Component
  const SortButton: React.FC<{
    column: SortColumn;
    children: React.ReactNode;
  }> = ({ column, children }) => (
    <button
      onClick={() => handleSort(column)}
      className="flex items-center space-x-1 hover:text-foreground transition-colors"
      aria-label={`Sort by ${String(column)}`}
    >
      <span>{children}</span>
      {sortColumn === column &&
        (sortDirection === "asc" ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        ))}
    </button>
  );

  // Loading Spinner Component
  const LoadingSpinner = () => (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-primary/30 border-t-indigo-primary rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-indigo-gradient rounded-full animate-pulse"></div>
        </div>
      </div>
      <div className="text-center">
        <p className="text-indigo-primary font-semibold">Loading document data...</p>
        <p className="text-sm text-muted-foreground">Please wait a moment.</p>
      </div>
    </div>
  );

  // Shimmer Loader Component
  const ShimmerLoader = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-muted h-32 rounded-md shadow-sm"></div>
      ))}
    </div>
  );

  // Summary Cards Section
  const summaryData: SummaryCardData[] = [
    {
      label: "Expiring in 1 Month",
      count: counts.expiring_within_1_month || 0,
      icon: TriangleAlert,
      color: "text-red-600",
      value: "1",
      bgColor: "from-red-50 to-red-100"
    },
    {
      label: "Expiring in 3 Months",
      count: counts.expiring_within_3_months || 0,
      icon: CircleAlert,
      color: "text-orange-600",
      value: "3",
      bgColor: "from-orange-50 to-orange-100"
    },
    {
      label: "Expiring in 7 Months",
      count: counts.expiring_within_7_months || 0,
      icon: ClockAlert,
      color: "text-yellow-600",
      value: "7",
      bgColor: "from-yellow-50 to-yellow-100"
    },
    {
      label: "Expired",
      count: counts.expired || 0,
      icon: ShieldX,
      color: "text-gray-600",
      value: "expired",
      bgColor: "from-gray-50 to-gray-100"
    },
    {
      label: "No AEP",
      count: counts.missing || 0,
      icon: BookX,
      color: "text-gray-600",
      value: "missing",
      bgColor: "from-slate-50 to-slate-100"
    }
  ];

  // Filter options for SearchAndFilters
  const statusOptions: FilterOption[] = [
    { value: "Active", label: "Active" },
    { value: "Expiring Soon", label: "Expiring Soon" },
    { value: "Expired", label: "Expired" }
  ];

  const baseOptions: FilterOption[] = [
    { value: "DEL", label: "Delhi" },
    { value: "BOM", label: "Mumbai" },
    { value: "BLR", label: "Bangalore" },
    { value: "MAA", label: "Chennai" }
  ];

  // ===== RENDER =====
  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-aviation-secondary">
          Airport Entry Pass (AEP)
        </h1>
        <p className="text-muted-foreground">
          Manage and track airport entry pass renewals
        </p>
      </div>

      {/* Summary Cards */}
      <section className="mb-10">
        {loading ? (
          <ShimmerLoader />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            {summaryData.map((item, idx) => {
              const IconComponent = item.icon;
              const isActive = activeCard === item.value;

              // ✅ Determine border and ring color based on card type
              const getBorderColor = () => {
                if (!isActive) return "border-white";

                switch (item.value) {
                  case "1": // Expiring in 1 Month
                    return "border-red-600 ring-1 ring-red-600";
                  case "3": // Expiring in 3 Months
                    return "border-orange-600 ring-1 ring-orange-600";
                  case "7": // Expiring in 7 Months
                    return "border-yellow-600 ring-1 ring-yellow-600";
                  case "expired": // Expired
                    return "border-gray-600 ring-1 ring-gray-600";
                  case "missing": // No AEP
                    return "border-slate-400 ring-1 ring-slate-600";
                  default:
                    return "border-white";
                }
              };

              return (
                <div
                  key={item.label}
                  className={`bg-gradient-to-br ${item.bgColor} rounded-2xl p-6 border-2 shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer ${getBorderColor()}`}
                  style={{ animation: `fadeInUp 0.8s ease-out ${idx * 100}ms both` }}
                  onClick={() => {
                    setActiveCard(prev => prev === item.value ? null : item.value);
                    handleCardClick(item.value);
                  }}
                >
                  <div className="text-center">
                    {/* Icon */}
                    <div className="flex justify-center mb-3">
                      <IconComponent className={`w-8 h-8 ${item.color}`} />
                    </div>

                    {/* Count */}
                    <div className="text-3xl font-bold mb-1 text-[#000099]">
                      {item.count}
                    </div>

                    {/* Label */}
                    <div className="text-gray-700 text-sm font-medium">
                      {item.label}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Loading State */}
      {loads && !query && <LoadingSpinner />}

      {/* Main Content */}
      {!tableLoading && !loading && (
        <>
          <hr className="border-t border-border mb-6" />

          {/* Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by Name, IGA, or Email..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-[#000099] focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              

          {loads && <LoadingSpinner />}

          {/* Data Table */}
          {!loads && (
            <div className="overflow-x-auto">
              <div className="aviation-card">
                <div className="p-6 border-b border-border">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="text-lg font-semibold">{getTableTitle()}</h3>

                    {!query && (
                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto items-center">
                        <button
                          onClick={() => handleDownloadCSV(rangeval)}
                          disabled={isExporting}
                          className="bg-[#edfaff] text-black px-3 py-2 mb-3 border border-gray-200 rounded-lg hover:bg-gray-100 cursor-pointer transition disabled:opacity-50"
                        >
                          {isExporting ? 'Downloading...' : 'Download CSV'}
                        </button>
                      </div>
                    )}

                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          <SortButton column="name">Name</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="base">Base</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="iga">IGA Code</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="email">Email</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="daysLeft">Days Left</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="expiryDate">Expiry Date</SortButton>
                        </TableHead>
                        <TableHead>
                          <SortButton column="status">Status</SortButton>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {!query && 
                      (sortedData?.length? sortedData:data)?.map((aep) => (
                        <TableRow key={aep.iga}>
                          <TableCell>
                            {aep.name}
                            <span
                              onClick={() => callPhone(aep.phone)}
                              style={{ cursor: "pointer", marginLeft: "8px" }}
                              title="Call"
                            >
                              📞
                            </span>
                          </TableCell>
                          <TableCell>{aep.base}</TableCell>
                          <TableCell className="font-mono">{aep.iga}</TableCell>
                          <TableCell>{aep.email}</TableCell>
                          <TableCell className={getDaysLeftColor(aep.daysLeft || 0)}>
                            {formatDaysLeft(aep.daysLeft || 0)}
                          </TableCell>
                          <TableCell>{formatDate(aep.expiryDate || aep.aep_expiry_date)}</TableCell>
                          <TableCell>
                            <span className={getStatusColor(aep.status || "")}>
                              {aep.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}

                      {query && sortedResults?.map((aep) => (
                        <TableRow key={aep.iga}>
                          <TableCell>
                            {aep.name}
                            <span
                              onClick={() => callPhone(aep.phone)}
                              style={{ cursor: "pointer", marginLeft: "8px" }}
                              title="Call"
                            >
                              📞
                            </span>
                          </TableCell>
                          <TableCell>{aep.base}</TableCell>
                          <TableCell className="font-mono">{aep.iga}</TableCell>
                          <TableCell>{aep.email}</TableCell>
                          <TableCell className={getDaysLeftColor(aep.daysLeft || 0)}>
                            {formatDaysLeft(aep.daysLeft || 0)}
                          </TableCell>
                          <TableCell>{formatDate(aep.expiryDate || aep.aep_expiry_date)}</TableCell>
                          <TableCell>
                            <span className={getStatusColor(aep.status || "")}>
                              {aep.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}


                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AEPManagement;
