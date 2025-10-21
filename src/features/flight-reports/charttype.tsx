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
  Area,
} from "recharts";

interface ChartData {
  [key: string]: string | number;
}

interface DynamicChartProps {
  jsonData: any;
  query: string;
  type: string;
}

// ✅ Updated to match IndiGo card-glass design
const cardStyle: React.CSSProperties = {
  backgroundColor: "rgba(255, 255, 255, 0.95)",
  backdropFilter: "blur(24px)",
  border: "1px solid rgba(229, 231, 235, 0.5)",
  borderRadius: "16px",
  padding: "24px",
  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  marginTop: "1rem",
  marginBottom: "1rem",
};

// ✅ Updated to match IndiGo header style with gradient accent
const headerStyle: React.CSSProperties = {
  margin: 0,
  fontSize: "1.5rem",
  fontWeight: 700,
  color: "#000099",
  marginBottom: "16px",
  textAlign: "left",
  textTransform: "capitalize",
  letterSpacing: "0.02em",
  lineHeight: 1.3,
  fontFamily: "BauhausStd-Medium, sans-serif",
  padding: "0",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

// ✅ Updated AI Summary section with yellow highlight (matching your previous design)
const sectionStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  fontWeight: 600,
  color: "#000099",
  fontSize: "0.875rem",
  fontFamily: "Inter, sans-serif",
  background: "rgba(254, 249, 195, 0.5)", // Yellow-50 with transparency
  padding: "12px 16px",
  borderLeft: "4px solid #facc15", // Yellow-400
  borderRadius: "8px",
  lineHeight: 1.6,
  marginBottom: "16px",
};

const summaryTextStyle: React.CSSProperties = {
  fontSize: "0.875rem",
  color: "#78716c", // Gray-600
  fontWeight: 400,
  marginTop: "8px",
  lineHeight: 1.6,
};

// ✅ Subtle divider matching IndiGo theme
const dividerStyle: React.CSSProperties = {
  borderTop: "1px dashed rgba(0, 0, 153, 0.2)",
  margin: "20px 0",
  opacity: 0.6,
};

// ✅ Updated table container with IndiGo styling
const tableContainerStyle: React.CSSProperties = {
  marginTop: "16px",
  border: "1px solid rgba(229, 231, 235, 0.5)",
  borderRadius: "12px",
  overflow: "auto",
  maxHeight: "400px",
  maxWidth: "100%",
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "separate",
  borderSpacing: 0,
};

// ✅ Updated table header with IndiGo gradient
const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "12px 16px",
  background: "linear-gradient(to right, #000099, #1e40af)",
  color: "#ffffff",
  fontSize: "0.75rem",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  fontWeight: 600,
  borderBottom: "1px solid rgba(229, 231, 235, 0.5)",
  position: "sticky",
  top: 0,
  zIndex: 1,
  whiteSpace: "nowrap",
};

// ✅ Updated table cell styling
const tdStyle: React.CSSProperties = {
  padding: "12px 16px",
  borderBottom: "1px solid rgba(243, 244, 246, 1)",
  fontSize: "0.875rem",
  color: "#374151", // Gray-700
  verticalAlign: "top",
  wordBreak: "break-word",
  transition: "background-color 0.2s ease",
};

const chartType: React.FC<DynamicChartProps> = ({ jsonData, query, type }) => {
  if (!jsonData) {
    return (
      <div style={cardStyle}>
        <p style={{ textAlign: "center", color: "#6b7280" }}>No data available</p>
      </div>
    );
  }

  const data = jsonData.chart.data;
  const sample = data[0];
  console.log("sample", sample);

  const numericKeys = Object.keys(sample).filter(
    (k) => typeof sample[k] === "number"
  );
  const stringKeys = Object.keys(sample).filter(
    (k) => typeof sample[k] === "string"
  );

  if (numericKeys.length === 0 || stringKeys.length === 0) {
    return (
      <div style={cardStyle}>
        <p style={{ textAlign: "center", color: "#6b7280" }}>
          Invalid data format for charting
        </p>
      </div>
    );
  }

  const valueKey = numericKeys[0];
  const labelKey = stringKeys[0];
  console.log("valueKey", valueKey);
  console.log("labelKey", labelKey);

  const labels = data.map((d: any) => String(d[labelKey]));
  const chartType = jsonData.chart.type;

  // ✅ Updated colors to match IndiGo palette
  const colors = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#A28EFF",
    "#FF6699",
  ];

  return (
    <div style={cardStyle}>
      {/* ✅ Header with colored dot indicator */}
      <h3 style={headerStyle}>
        <span style={{ 
          width: "8px", 
          height: "8px", 
          backgroundColor: "#000099", 
          borderRadius: "50%",
          display: "inline-block" 
        }}></span>
        {jsonData.chart.title}
      </h3>

      {/* ✅ AI Summary Section */}
      {jsonData?.insights?.summary ? (
        <>
          <div style={sectionStyle}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "1.25rem" }}>✨</span>
              <strong>AI Summary</strong>
            </span>
            <p style={summaryTextStyle}>{jsonData.insights.summary}</p>
          </div>
          <div style={dividerStyle} />
        </>
      ) : null}

      {jsonData?.insights.actionable_insights ? (
        <>
          <div style={sectionStyle}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "1.25rem" }}>✨</span>
              <strong>AI Action suggestions</strong>
            </span>
            <p style={summaryTextStyle}>{jsonData.insights.actionable_insights}</p>
          </div>
          <div style={dividerStyle} />
        </>
      ) : null}

      {/* Bar Chart */}
      {chartType === "bar" && (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey={labelKey} 
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "8px",
              }}
            />
            <Legend 
              wrapperStyle={{ fontSize: "0.875rem", color: "#6b7280" }}
            />
            <Bar 
              dataKey={valueKey} 
              fill="#000099" 
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}

      {/* Pie Chart */}
      {chartType === "pie" && (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "8px",
              }}
            />
            <Legend 
              wrapperStyle={{ fontSize: "0.875rem", color: "#6b7280" }}
            />
            <Pie
              data={jsonData.chart.data}
              dataKey={valueKey}
              nameKey={labelKey}
              cx="50%"
              cy="50%"
              outerRadius={120}
              label={(props: any) =>
                `${props.name} (${(props.percent * 100).toFixed(1)}%)`
              }
            >
              {jsonData.chart.data.map((_entry: any, index: number) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      )}

      {/* Line/Area Chart */}
      {chartType === "line" && (
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart
            data={jsonData.chart.data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#000099" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#000099" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey={labelKey}
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <YAxis 
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "8px",
              }}
            />
            <Area
              type="monotone"
              dataKey={valueKey}
              stroke="#000099"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorUv)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      {/* Table View */}
      {chartType === "table" && (
        <div style={tableContainerStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                {jsonData.chart.columns.map((col: any, index: number) => (
                  <th key={index} style={thStyle}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {jsonData.chart.data.map((row: any, rowIndex: number) => (
                <tr 
                  key={rowIndex}
                  style={{
                    backgroundColor: rowIndex % 2 === 0 ? "#ffffff" : "#f9fafb",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor = "#f3f4f6";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLTableRowElement).style.backgroundColor = 
                      rowIndex % 2 === 0 ? "#ffffff" : "#f9fafb";
                  }}
                >
                  {row.map((cell: any, cellIndex: number) => (
                    <td key={cellIndex} style={tdStyle}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default chartType;
