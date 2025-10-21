import React from 'react';
import { PassengerCard, FlightData, PassengerDetails } from '../../../../types/vip-passengers';

interface PassengerModalProps {
  passenger: PassengerCard | null;
  onClose: () => void;
  flightData: FlightData[];
}

const PassengerModal: React.FC<PassengerModalProps> = ({ passenger, onClose, flightData }) => {
  if (!passenger) return null;

  // Find the flight this passenger belongs to
  const passengerFlight = flightData.find(flight => 
    flight.passengers.some(p => p === passenger)
  );

  const formatBadgeData = (badge: PassengerDetails["badge_data"]) => {
    const labels: { [key: string]: string } = {
      LOYALTY_TIER: "Loyalty Tier",
      PROMOTER: "Promoter",
      DETRACTOR: "Detractor",
      PASSIVE: "Passive",
      DOCTOR_NURSE_AVAILABLE: "Medical Professional",
      DEFENSE_AVAILABLE: "Defense Personnel",
      CorporateTraveller: "Corporate Traveller",
      AttentionCustomer: "Requires Attention",
      FrequentFlyer: "Frequent Flyer",
      HighSpender: "High Spender",
      HOTELCUSTOMER: "Hotel Customer",
      AgeGroup: "Age Group",
    };

    return Object.entries(badge)
      .filter(([key, value]) => {
        if (key === "AgeGroup") return value !== "Age not Available";
        if (typeof value === "number") return value !== 0;
        return value.toString().trim() !== "";
      })
      .map(([key, value]) => ({
        label: labels[key] || key,
        value,
        showTick: value === 1,
      }));
  };

  // Handle close button click with event stopping
  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle modal content click to prevent event bubbling
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Enhanced Backdrop - Darker for better contrast */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm animate-modal-backdrop"
        onClick={handleBackdropClick}
      />
      
      {/* Modal - Much brighter and more prominent */}
      <div 
        className="relative bg-white rounded-3xl shadow-2xl border border-gray-200 w-full max-w-lg max-h-[90vh] overflow-hidden animate-fade-in-scale transform scale-100 z-10"
        onClick={handleModalClick}
      >
        
        {/* Enhanced Header - More vibrant gradient */}
        <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-purple-700 p-6 text-white relative shadow-lg">
          {/* Close Button - Fixed positioning and improved styling */}
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-3 right-3 z-20 text-white hover:text-gray-200 text-xl font-bold w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 transition-all duration-200 flex items-center justify-center shadow-md hover:shadow-lg hover:scale-110 border border-white/20"
            aria-label="Close modal"
          >
            <svg 
              className="w-4 h-4" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M6 18L18 6M6 6l12 12" 
              />
            </svg>
          </button>
          
          <div className="flex items-center gap-4 mb-4 pr-8">
            <div className="w-14 h-14 bg-white/25 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg border border-white/30">
              <span className="text-3xl">👤</span>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-2 text-white drop-shadow-sm">
                {passenger.name}
              </h3>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="bg-white/25 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold border border-white/30 shadow-sm">
                  Seat {passenger.seat}
                </span>
                <span className="text-white/90 text-sm font-medium">
                  Passenger #{passenger.passengerNum}
                </span>
              </div>
            </div>
          </div>

          {/* Enhanced Icons Row with images */}
          <div className="flex gap-2 flex-wrap">
            {passenger.icons.map((icon, i) => (
              <div
                key={i}
                className="w-10 h-10 bg-white/25 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-md border border-white/30 hover:bg-white/35 transition-all duration-300 overflow-hidden"
                title={icon.label}
              >
                <img 
                  src={icon.src} 
                  alt={icon.label}
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = '?';
                      parent.className += ' text-white text-sm';
                    }
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh] scrollbar-thin bg-gradient-to-b from-white to-gray-50/50">
          
          {/* Flight Info - Enhanced styling */}
          {passengerFlight && (
            <div className="mb-6 p-5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-3 text-lg">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">✈️</span>
                </div>
                Flight Information
              </h4>
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-800">
                  Flight {passengerFlight.flightNumber} • {passengerFlight.route}
                </p>
                <p className="text-xs text-gray-600 font-medium">
                  {passengerFlight.aircraft} • Departure: {passengerFlight.time} • {passengerFlight.date}
                </p>
              </div>
            </div>
          )}

          {/* Enhanced Content Sections */}
          <div className="space-y-5">
            {/* Passenger Details */}
            <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-3">
                <div className="w-3 h-3 bg-indigo-600 rounded-full shadow-sm"></div>
                Passenger Details
              </h4>
              <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl font-medium leading-relaxed">
                {passenger.details}
              </p>
            </div>

            {/* Service Requirements - Enhanced styling */}
            {Object.entries(passenger.fullDetails)
              .filter(([key, value]) => 
                typeof value === "string" && 
                value.trim() !== "" && 
                !["Seat Number", "Details", "badge_data"].includes(key)
              )
              .map(([key, value], i) => (
                <div key={i} className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
                  <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                    {key.replace(/_/g, " ")}
                  </h4>
                  <p className="text-sm text-gray-700 bg-blue-50 p-4 rounded-xl font-medium leading-relaxed border border-blue-100">
                    {value}
                  </p>
                </div>
              ))}

            {/* Badge Details - Much more prominent */}
            <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-3">
                <div className="w-3 h-3 bg-purple-600 rounded-full shadow-sm"></div>
                Passenger Attributes
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {formatBadgeData(passenger.fullDetails.badge_data).map((item, idx) => (
                  <div key={idx} className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1 block">
                          {item.label}
                        </span>
                        {!item.showTick && (
                          <span className="text-sm font-bold text-gray-900">
                            {item.value}
                          </span>
                        )}
                      </div>
                      {item.showTick && (
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
                          <span className="text-white font-bold text-sm">✓</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="border-t border-gray-200 p-6 bg-gradient-to-r from-gray-50 to-white">
          <button
            type="button"
            onClick={handleClose}
            className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-4 focus:ring-indigo-300"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default PassengerModal;
