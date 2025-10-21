import React, { useEffect, useState, useMemo } from "react";
import FlightCard from "./components/FlightSection/FlightSection";
import PassengerModal from "./components/PassengerModal/PassengerModal";
import Layout from "../../components/Layout";
import { PassengerDetails, PassengerCard, FlightData, PassengerIcon } from "../../types/vip-passengers";

// Updated to use actual images instead of emojis
const attributeIcons: { [key: string]: PassengerIcon } = {
  CorporateTraveller: { src: "/assets/corporate.png", label: "Corporate Traveller" },
  HighSpender: { src: "/assets/highspender.png", label: "High Spender" },
  HOTELCUSTOMER: { src: "/assets/hotel.png", label: "Hotel Customer" },
  FrequentFlyer: { src: "/assets/frequent_flyer.png", label: "Frequent Flyer" },
  DOCTOR_NURSE_AVAILABLE: { src: "/assets/doctor.png", label: "Doctor/Nurse Available" },
  DEFENSE_AVAILABLE: { src: "/assets/defence.png", label: "Defense Personnel" },
  AgeGroup_Senior: { src: "/assets/senior.png", label: "Senior Citizen" },
  AgeGroup_Child: { src: "/assets/child.png", label: "Child Passenger" },
  AgeGroup_Infant: { src: "/assets/infant.png", label: "Infant Passenger" },
  LOYALTY_TIER: { src: "/assets/loyality_tier.png", label: "Loyalty Tier" },
  Super6E: { src: "/assets/super6e.png", label: "Super 6E Member" },
  XL: { src: "/assets/stretch.png", label: "XL Seat Preference" },
};

const getIconsFromPassenger = (details: PassengerDetails): PassengerIcon[] => {
  const icons: PassengerIcon[] = [];
  const badge = details.badge_data;

  // Badge-based icons
  Object.entries(attributeIcons).forEach(([key, icon]) => {
    if (key.startsWith("AgeGroup_")) {
      if (badge.AgeGroup === key.replace("AgeGroup_", "")) {
        icons.push(icon);
      }
    } else if (key === "LOYALTY_TIER") {
      if (badge.LOYALTY_TIER && badge.LOYALTY_TIER !== "") {
        icons.push(icon);
      }
    } else if (key === "Super6E") {
      if (badge.LOYALTY_TIER?.includes("6E")) {
        icons.push(icon);
      }
    } else if (badge[key as keyof typeof badge] === 1) {
      icons.push(icon);
    }
  });

  // Preference-based icons
  if (details["Seat Upgrades"]?.includes("XL")) {
    icons.push(attributeIcons["XL"]);
  }

  return icons;
};

const VIPCustomers: React.FC = () => {
  const [flights, setFlights] = useState<FlightData[]>([]);
  const [selectedPassenger, setSelectedPassenger] = useState<PassengerCard | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchPassengerData = async () => {
      try {
        const response = await fetch(
          "https://6e-ifs-365-dev.goindigo.in/api/getTopCustomersPerFlight",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ startStation: "DEL" }),
          }
        );

        if (!response.ok) throw new Error(`API error: ${response.status}`);

        const data = await response.json();
        const flightsRaw = data.CustomerListPerFlight;

        const transformedFlights: FlightData[] = flightsRaw.map((flightRaw: any) => {
          const passengers: PassengerCard[] = Object.entries(
            flightRaw.Top10Customers || {}
          ).map(([name, passengerData]: [string, any], index: number) => {
            const details: PassengerDetails = {
              ...passengerData,
              badge_data: passengerData.badge_data || {
                LOYALTY_TIER: "",
                HOTELCUSTOMER: 0,
                PROMOTER: 0,
                DETRACTOR: 0,
                PASSIVE: 0,
                DOCTOR_NURSE_AVAILABLE: 0,
                DEFENSE_AVAILABLE: 0,
                CorporateTraveller: 0,
                AttentionCustomer: 0,
                FrequentFlyer: 0,
                HighSpender: 0,
                AgeGroup: "",
              },
            };

            return {
              name,
              seat: details["Seat Number"] || "--",
              tier: details.badge_data.LOYALTY_TIER || "Standard",
              details: details.Details || "No details available",
              icons: getIconsFromPassenger(details),
              passengerNum: index + 1,
              fullDetails: details,
            };
          });

          return {
            flightNumber: flightRaw.flightNumber.toString(),
            time: flightRaw.startTimeOffset,
            date: flightRaw.scheduledStartTime.split("T")[0].split("-").reverse().join("-"), // Convert to dd-mm-yyyy
            aircraft: flightRaw.equipment?.plannedaircraftTypeICAO || "Unknown",
            route: `${flightRaw.startStation} → ${flightRaw.endStation}`,
            passengers,
          };
        });

        setFlights(transformedFlights);
        setLoading(false);
      } catch (error) {
        console.error("Failed to fetch passenger data:", error);
        setLoading(false);
      }
    };

    fetchPassengerData();
  }, []);

  // Filter flights based on search query
  const filteredFlights = useMemo(() => {
    if (!searchQuery.trim()) {
      return flights;
    }

    return flights.filter(flight =>
      flight.flightNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flight.route.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [flights, searchQuery]);

  const handlePassengerClick = (passenger: PassengerCard) => {
    setSelectedPassenger(passenger);
  };

  const handleCloseModal = () => {
    setSelectedPassenger(null);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const clearSearch = () => {
    setSearchQuery("");
  };

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="space-y-4 lg:space-y-6">
        {/* Header Card - Fully Responsive */}
        <div className="card-glass shadow-lg border border-indigo-100">
          <div className="p-4 sm:p-6">
            {/* Mobile: Stacked Layout */}
            <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0 lg:gap-6">

              {/* Header Content - Responsive */}
              <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo flex-shrink-0">
                  <span className="text-white font-bold text-sm sm:text-lg">✈️</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 leading-tight">
                    VIP Customers by Flight
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                    Click on any flight card to view VIP passengers and their special requirements
                  </p>
                </div>
              </div>

              {/* Right: Search Bar with Gradient Border */}
              <div className="w-full lg:w-80 xl:w-96 flex-shrink-0">
                {/* Gradient Border Container */}
                <div className="p-[3px] rounded-full bg-gradient-to-r from-yellow-400 via-red-500 via-green-400 to-blue-500 animate-glow">
                  <div className="relative bg-white rounded-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      placeholder="Search by flight number or route..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="block w-full pl-11 sm:pl-12 pr-12 py-3 sm:py-3.5 bg-transparent border-0 rounded-full leading-5 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 text-sm transition-all duration-300 focus:ring-0"
                    />
                    {searchQuery && (
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <button
                          onClick={clearSearch}
                          className="text-gray-400 hover:text-red-500 transition-colors duration-200 p-1 hover:bg-red-50 rounded-full"
                          aria-label="Clear search"
                        >
                          <svg className="h-4 w-4 sm:h-5 sm:w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Search Results Info - Responsive */}
                {searchQuery && (
                  <div className="mt-2 sm:mt-3 text-xs text-gray-500 px-2">
                    {filteredFlights.length === 0 ? (
                      <span className="text-red-500 font-medium flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        No flights found
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-green-600 font-medium">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {filteredFlights.length} of {flights.length} flights shown
                      </span>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Loading State - Responsive */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[300px] sm:min-h-[400px]">
            <div className="card-glass max-w-xs sm:max-w-sm w-full mx-4">
              <div className="flex flex-col items-center gap-4 sm:gap-6 p-6">
                <img src="/assets/indigo-logo.png" alt="IndiGo Logo" className="h-12 sm:h-16 opacity-80" />
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-indigo-primary"></div>
                  <span className="text-indigo-primary font-semibold text-base sm:text-lg">
                    Loading VIP passengers...
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div className="bg-indigo-primary h-2 rounded-full animate-pulse w-3/4"></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {filteredFlights.length === 0 ? (
              <div className="text-center py-8 sm:py-12 px-4">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <span className="text-xl sm:text-2xl">
                    {searchQuery ? "🔍" : "✈️"}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">
                  {searchQuery ? "No matching flights found" : "No flights found"}
                </h3>
                <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
                  {searchQuery ? (
                    <>
                      Try searching with a different flight number or route.
                      <button
                        onClick={clearSearch}
                        className="ml-2 text-indigo-600 hover:text-indigo-800 font-medium underline"
                      >
                        Clear search
                      </button>
                    </>
                  ) : (
                    "No VIP passengers data available at the moment."
                  )}
                </p>
              </div>
            ) : (
              filteredFlights.map((flight, index) => (
                <FlightCard
                  key={flight.flightNumber}
                  flight={flight}
                  onPassengerClick={handlePassengerClick}
                  baseIndex={index * 10}
                />
              ))
            )}
          </div>
        )}

        {/* Summary Stats - Responsive
        {filteredFlights.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 mt-6 sm:mt-8 animate-fade-in-up">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-8 text-sm">
              <div className="text-center">
                <span className="block text-indigo-primary font-bold text-xl sm:text-2xl mb-1">
                  {filteredFlights.length}
                </span>
                <span className="text-gray-600 text-xs sm:text-sm">
                  {searchQuery ? "Matching Flights" : "Total Flights"}
                </span>
              </div>
              
              <div className="hidden sm:block w-px h-8 sm:h-12 bg-gray-300"></div>
              <div className="block sm:hidden w-12 h-px bg-gray-300"></div>
              
              <div className="text-center">
                <span className="block text-indigo-primary font-bold text-xl sm:text-2xl mb-1">
                  {filteredFlights.reduce((total, flight) => total + flight.passengers.length, 0)}
                </span>
                <span className="text-gray-600 text-xs sm:text-sm">VIP Passengers</span>
              </div>
              
              {searchQuery && (
                <>
                  <div className="hidden sm:block w-px h-8 sm:h-12 bg-gray-300"></div>
                  <div className="block sm:hidden w-12 h-px bg-gray-300"></div>
                  <div className="text-center">
                    <span className="block text-gray-500 font-bold text-lg sm:text-xl mb-1">
                      {flights.length - filteredFlights.length}
                    </span>
                    <span className="text-gray-500 text-xs sm:text-sm">Hidden</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )} */}
      </div>

      <PassengerModal
        passenger={selectedPassenger}
        onClose={handleCloseModal}
        flightData={filteredFlights}
      />

      {/* Custom Tooltip Styles */}
      <style>{`
        .tooltip {
          position: relative;
          display: inline-block;
        }
        
        .tooltip .tooltiptext {
          visibility: hidden;
          width: max-content;
          max-width: 200px;
          background-color: rgba(0, 0, 0, 0.9);
          color: white;
          text-align: center;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 12px;
          font-weight: 500;
          line-height: 1.4;
          
          /* Position the tooltip */
          position: absolute;
          z-index: 1000;
          bottom: 125%;
          left: 50%;
          transform: translateX(-50%);
          
          /* Fade in tooltip */
          opacity: 0;
          transition: opacity 0.3s ease, visibility 0.3s ease;
          
          /* Arrow */
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .tooltip .tooltiptext::after {
          content: "";
          position: absolute;
          top: 100%;
          left: 50%;
          margin-left: -5px;
          border-width: 5px;
          border-style: solid;
          border-color: rgba(0, 0, 0, 0.9) transparent transparent transparent;
        }
        
        .tooltip:hover .tooltiptext {
          visibility: visible;
          opacity: 1;
        }
        
        /* Mobile adjustments */
        @media (max-width: 640px) {
          .tooltip .tooltiptext {
            font-size: 11px;
            padding: 6px 10px;
            max-width: 150px;
          }
        }
      `}</style>
    </Layout>
  );
};

export default VIPCustomers;
