import React, { useState } from 'react';
import PassengerCard from '../PassengerCard/PassengerCard';
import { FlightData, PassengerCard as PassengerCardData } from '../../../../types/vip-passengers';

interface FlightCardProps {
  flight: FlightData;
  onPassengerClick: (passenger: PassengerCardData) => void;
  baseIndex?: number;
}

const FlightCard: React.FC<FlightCardProps> = ({ flight, onPassengerClick, baseIndex = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="card-glass mb-6 overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-indigo-lg">
      {/* Flight Header - Clickable to Toggle */}
      <div 
        className="p-6 cursor-pointer hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300"
        onClick={toggleExpanded}
      >
        <div className="flex justify-between items-center">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="avatar-indigo">
                <span className="text-white font-bold text-sm">✈️</span>
              </div>
              <h3 className="text-xl font-bold text-indigo-primary">
                Flight {flight.flightNumber}
              </h3>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                {flight.time}
              </span>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                {flight.aircraft}
              </span>
              <span>•</span>
              <span className="font-medium">{flight.route}</span>
            </div>
            
            <div className="flex items-center gap-4 text-xs text-gray-500">
          
              
              <span>{flight.date}</span>
            </div>
          </div>

          {/* Expand/Collapse Icon */}
          <div className="ml-6">
            <div className={`transform transition-all duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors">
                <svg 
                  className="w-5 h-5 text-gray-600" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M19 9l-7 7-7-7" 
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Passengers Section - Collapsible */}
      <div 
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isExpanded ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="border-t border-gray-100 p-6 pt-6 bg-gradient-to-br from-gray-50/50 to-blue-50/30">
          
          {/* Passengers Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {flight.passengers.map((passenger, idx) => (
              <PassengerCard
                key={idx}
                passenger={passenger}
                index={baseIndex + idx}
                onClick={onPassengerClick}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;
