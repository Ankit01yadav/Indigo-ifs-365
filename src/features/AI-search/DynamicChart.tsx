import React from "react";
import {
  AreaChart,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  Area
} from "recharts";
import { Plus, Minus, BarChart3, PieChart as PieChartIcon, TrendingUp, Download, Maximize2 } from "lucide-react";

interface ChartData {
  [key: string]: string | number;
}

interface JsonData {
  response: ChartData[];
}

interface DynamicChartProps {
  jsonData: JsonData;
  query: string;
  type: string;
}

const DynamicChart: React.FC<DynamicChartProps> = ({ jsonData, query, type }) => {
  if (!jsonData || !jsonData.response || jsonData.response.length === 0) {
    return (
      <div className="card-glass shadow-md border border-gray-200 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">No data available for visualization</p>
        </div>
      </div>
    );
  }

  const data = jsonData.response;
  const sample = data[0];

  const numericKeys = Object.keys(sample).filter(
    (k) => typeof sample[k] === "number"
  );
  const stringKeys = Object.keys(sample).filter(
    (k) => typeof sample[k] === "string"
  );

  if (numericKeys.length === 0 || stringKeys.length === 0) {
    return (
      <div className="card-glass shadow-md border border-red-200 p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-red-600 text-sm font-medium">Invalid data format for charting</p>
          <p className="text-gray-500 text-xs mt-1">Data must contain both numeric and string values</p>
        </div>
      </div>
    );
  }

  const valueKey = numericKeys[0];
  const labelKey = stringKeys[0];

  const detectChartType = (labels: string[]): "bar" | "line" | "pie" => {
    if (labels.every((l) => /^\d{4}-\d{2}-\d{2}$/.test(l))) return "line";
    if (labels.length <= 6) return "pie";
    return "bar";
  };

  const labels = data.map((d) => String(d[labelKey]));
  const chartType = detectChartType(labels);

  const colors = [
    "#000099", "#3b82f6", "#8b5cf6", "#ec4899", "#ef4444", "#f59e0b",
    "#10b981", "#06b6d4", "#84cc16", "#f97316"
  ];

  const getChartIcon = (type: string) => {
    switch (type) {
      case "bar": return <BarChart3 className="w-4 h-4" />;
      case "pie": return <PieChartIcon className="w-4 h-4" />;
      case "line": return <TrendingUp className="w-4 h-4" />;
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  const getChartTypeLabel = (type: string) => {
    switch (type) {
      case "bar": return "Bar Chart";
      case "pie": return "Pie Chart";
      case "line": return "Area Chart";
      default: return "Chart";
    }
  };

  const addToDashboard = () => {
    const existing = localStorage.getItem("dashboardCharts");
    const charts = existing ? JSON.parse(existing) : [];
    charts.push({ jsonData, query });
    localStorage.setItem("dashboardCharts", JSON.stringify(charts));
    window.location.reload();
  };

  const removeFromDashboard = () => {
    const existing = localStorage.getItem("dashboardCharts");
    const charts = existing ? JSON.parse(existing) : [];
    const filteredCharts = charts.filter((item: any) => 
      !(JSON.stringify(item.jsonData) === JSON.stringify(jsonData) && item.query === query)
    );
    localStorage.setItem("dashboardCharts", JSON.stringify(filteredCharts));
    window.location.reload();
  };

  const handleDownload = () => {
    // Create a simple CSV download
    const csvContent = [
      [labelKey, valueKey].join(","),
      ...data.map(row => [row[labelKey], row[valueKey]].join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${query.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_data.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
      {/* Chart Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-indigo-100 rounded-lg">
                {getChartIcon(chartType)}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">{query}</h3>
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  {getChartTypeLabel(chartType)} • {data.length} data points
                </p>
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
              title="Download Data"
            >
              <Download className="w-4 h-4" />
            </button>
            
            {type === "new" && (
              <button 
                onClick={addToDashboard}
                className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-all duration-300 text-sm font-medium"
              >
                <Plus className="w-3 h-3" />
                Add to Dashboard
              </button>
            )}
            
            {type === "added" && (
              <button 
                onClick={removeFromDashboard}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all duration-300 text-sm font-medium"
              >
                <Minus className="w-3 h-3" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chart Content */}
      <div className="p-4">
        {chartType === "bar" && (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey={labelKey} 
                tick={{ fontSize: 12, fill: '#666' }}
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={{ stroke: '#e0e0e0' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#666' }}
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={{ stroke: '#e0e0e0' }}
              />
              <Tooltip 
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Bar 
                dataKey={valueKey} 
                fill="#000099" 
                radius={[4, 4, 0, 0]}
                name={valueKey.charAt(0).toUpperCase() + valueKey.slice(1)}
              />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartType === "line" && (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <defs>
                <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#000099" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#000099" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey={labelKey} 
                tick={{ fontSize: 12, fill: '#666' }}
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={{ stroke: '#e0e0e0' }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#666' }}
                axisLine={{ stroke: '#e0e0e0' }}
                tickLine={{ stroke: '#e0e0e0' }}
              />
              <Tooltip 
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey={valueKey} 
                stroke="#000099" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorArea)" 
                name={valueKey.charAt(0).toUpperCase() + valueKey.slice(1)}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        {chartType === "pie" && (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Tooltip 
                contentStyle={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend 
                wrapperStyle={{ paddingTop: '20px' }}
                iconType="circle"
              />
              <Pie
                data={data}
                dataKey={valueKey}
                nameKey={labelKey}
                outerRadius={140}
                innerRadius={60}
                paddingAngle={2}
                label={({value, percent}) => `${((percent as number) * 100).toFixed(1)}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={colors[index % colors.length]}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Chart Footer */}
      <div className="border-t border-gray-100 px-4 py-3">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Generated by AI • {new Date().toLocaleDateString()}</span>
          <span>{data.length} records analyzed</span>
        </div>
      </div>
    </div>
  );
};

export default DynamicChart;
