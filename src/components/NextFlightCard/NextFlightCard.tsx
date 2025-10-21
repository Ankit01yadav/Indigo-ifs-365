import React from 'react';
import Badge from '../common/Badge';

const NextFlightCard: React.FC = () => {
  const flightItems = [
    { value: "6E-234", label: "Flight Number" },
    { value: "DEL → CCU", label: "Route" },
    { value: "05:30", label: "Report Time" },
    { value: "2", label: "VIP Passengers" }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6" style={{animation: 'fadeInUp 0.8s ease-out 400ms both'}}>
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3 md:mb-0">Next Flight</h2>
        <Badge status="Scheduled">SCHEDULED</Badge>
      </div>
      <div className="bg-gradient-to-r from-[#000099] to-blue-600 rounded-xl p-6 text-white">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {flightItems.map((item, idx) => (
            <div key={idx} className="transform hover:scale-110 transition-all duration-300">
              <div className="text-2xl font-bold mb-1 text-yellow-300">
                {item.value}
              </div>
              <div className="text-white/80 text-xs">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NextFlightCard;
