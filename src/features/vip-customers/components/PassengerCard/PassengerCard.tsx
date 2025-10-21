import React from 'react';
import { PassengerCard as PassengerCardType } from '../../../../types/vip-passengers';

interface PassengerCardProps {
  passenger: PassengerCardType;
  index: number;
  onClick: (passenger: PassengerCardType) => void;
}

const PassengerCard: React.FC<PassengerCardProps> = ({ passenger, index, onClick }) => {
  return (
    <div
      className="bg-white rounded-2xl border-2 border-gray-200 p-5 hover:shadow-xl hover:border-indigo-300 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:bg-gradient-to-br hover:from-white hover:to-blue-50/80 shadow-lg"
      style={{ animation: `fadeInUp 0.8s ease-out ${index * 50}ms both` }}
      onClick={() => onClick(passenger)}
    >
      {/* Seat Number and Icons Row */}
      <div className="flex items-center justify-between mb-4">
        {/* Enhanced Seat Number */}
        <div className="border-2 border-indigo-600 text-indigo-600 bg-white rounded-xl px-2 py-1 shadow-md">
          <span className="font-bold text-sm">{passenger.seat}</span>
        </div>


        {/* Enhanced Icons Row with actual images */}
        <div className="flex gap-2">
          {passenger.icons.slice(0, 3).map((icon, i) => (
            <div 
              key={i} 
              className="w-8 h-8 flex items-center justify-center bg-gradient-to-br from-gray-50 to-white rounded-full border-2 border-gray-200 hover:scale-110 transition-transform shadow-sm overflow-hidden"
              title={icon.label}
            >
              <img 
                src={icon.src} 
                alt={icon.label}
                className="w-5 h-5 object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = '?';
                    parent.className += ' text-gray-500 text-xs';
                  }
                }}
              />
            </div>
          ))}
          {passenger.icons.length > 3 && (
            <div className="w-8 h-8 flex items-center justify-center bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full border-2 border-indigo-200 text-xs font-bold text-indigo-700 shadow-sm">
              +{passenger.icons.length - 3}
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Passenger Info */}

      <div className="mb-4">
        <p className="text-gray-900 text-sm font-bold mb-2 leading-tight">
          {passenger.name}
        </p>
        <div className="flex items-center">
          <p className="text-indigo-700 text-xs font-semibold bg-indigo-50 px-2 py-1 rounded-full">
            {passenger.tier}
          </p>
        </div>
      </div>


      {/* Enhanced Details */}
      <div className="text-gray-700 text-xs leading-relaxed mb-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
        {passenger.details}
      </div>



    </div>
  );
};

export default PassengerCard;
