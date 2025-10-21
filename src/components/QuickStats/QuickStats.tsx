import React from 'react';

const QuickStats: React.FC = () => {
  const stats = [
    { value: "2", label: "Today's Flights", color: "text-[#000099]" },
    { value: "8.5h", label: "Flight Hours", color: "text-emerald-600" },
    { value: "5", label: "VIP Passengers", color: "text-purple-600" },
    { value: "92%", label: "Grooming Score", color: "text-yellow-600" }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl p-6 border border-gray-200 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          style={{
            animation: `fadeInUp 0.8s ease-out ${idx * 100}ms both`
          }}
        >
          <div className={`text-3xl font-bold mb-2 ${stat.color}`}>
            {stat.value}
          </div>
          <div className="text-gray-600 text-xs font-medium">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default QuickStats;
