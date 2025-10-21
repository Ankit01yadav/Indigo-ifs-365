import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';

// Dummy data
const crewMemberData = {
  name: "Priya Sharma",
  employeeId: "6E-CC-2019-0154",
  position: "Senior Cabin Crew",
  base: "Delhi (DEL)",
  flightHours: 2850,
  totalFlights: 485,
  rating: 4.8,
  nextFlight: {
    flightNumber: "6E-2451",
    route: "DEL → BOM",
    departure: "14:30",
    arrival: "16:45",
    aircraft: "A320",
    gate: "A12",
    status: "On Time",
    crew: ["Capt. Rajesh Kumar", "F/O Amit Shah", "Priya Sharma", "Neha Patel"]
  },
  recentFlights: [
    { flightNumber: "6E-123", route: "DEL-BOM", date: "09-10-2025", status: "Completed", rating: 5 },
    { flightNumber: "6E-456", route: "BOM-DEL", date: "08-10-2025", status: "Completed", rating: 4 },
    { flightNumber: "6E-789", route: "DEL-BLR", date: "07-10-2025", status: "Completed", rating: 5 },
  ],
  notifications: [
    { id: 1, type: "training", message: "Safety Training Due: 15-Nov-2025", priority: "medium" },
    { id: 2, type: "flight", message: "Flight Schedule Updated", priority: "high" },
    { id: 3, type: "announcement", message: "New Uniform Guidelines Available", priority: "low" }
  ],
  upcomingSchedule: [
    { date: "11-10-2025", flight: "6E-234", route: "DEL-CCU", time: "06:30", status: "Assigned" },
    { date: "12-10-2025", flight: "6E-567", route: "CCU-DEL", time: "12:15", status: "Assigned" },
    { date: "13-10-2025", flight: "Rest Day", route: "-", time: "-", status: "Off" },
    { date: "14-10-2025", flight: "6E-890", route: "DEL-BOM", time: "18:45", status: "Tentative" },
  ]
};

const Crew_Dashboard: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'on time': return 'text-green-600 bg-green-50';
      case 'delayed': return 'text-red-600 bg-red-50';
      case 'assigned': return 'text-blue-600 bg-blue-50';
      case 'tentative': return 'text-yellow-600 bg-yellow-50';
      case 'off': return 'text-gray-600 bg-gray-50';
      case 'completed': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="min-h-screen bg-gray-50 p-4 space-y-6">
        
        {/* Welcome Header */}
        <div className="card-glass">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Welcome back, {crewMemberData.name.split(' ')[0]}! 
              </h1>
              <p className="text-gray-600">
                {crewMemberData.position} • {crewMemberData.employeeId} • Base: {crewMemberData.base}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Current Time</p>
              <p className="text-lg font-mono text-indigo-primary">
                {currentTime.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card-glass text-center">
            <div className="text-2xl font-bold text-indigo-primary">{crewMemberData.flightHours}</div>
            <div className="text-sm text-gray-600">Flight Hours</div>
          </div>
          <div className="card-glass text-center">
            <div className="text-2xl font-bold text-indigo-primary">{crewMemberData.totalFlights}</div>
            <div className="text-sm text-gray-600">Total Flights</div>
          </div>
          <div className="card-glass text-center">
            <div className="text-2xl font-bold text-indigo-primary">{crewMemberData.rating}</div>
            <div className="text-sm text-gray-600">Rating </div>
          </div>
          <div className="card-glass text-center">
            <div className="text-2xl font-bold text-green-600">12</div>
            <div className="text-sm text-gray-600">This Month</div>
          </div>
        </div>

        {/* Next Flight Card */}
        <div className="card-glass">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl"></span>
            Next Flight
          </h2>
          <div className="bg-indigo-gradient rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold">{crewMemberData.nextFlight.flightNumber}</h3>
                <p className="text-white/80">{crewMemberData.nextFlight.aircraft}</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(crewMemberData.nextFlight.status)} text-green-800 bg-green-200`}>
                {crewMemberData.nextFlight.status}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-white/70 text-sm">Route</p>
                <p className="text-lg font-bold">{crewMemberData.nextFlight.route}</p>
              </div>
              <div className="text-center">
                <p className="text-white/70 text-sm">Departure</p>
                <p className="text-lg font-bold">{crewMemberData.nextFlight.departure}</p>
              </div>
              <div className="text-center">
                <p className="text-white/70 text-sm">Gate</p>
                <p className="text-lg font-bold">{crewMemberData.nextFlight.gate}</p>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-white/70 text-sm mb-2">Crew Members:</p>
              <div className="flex flex-wrap gap-2">
                {crewMemberData.nextFlight.crew.map((member, index) => (
                  <span key={index} className="bg-white/20 px-3 py-1 rounded-full text-sm">
                    {member}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Recent Flights */}
          <div className="card-glass">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-2xl"></span>
              Recent Flights
            </h2>
            <div className="space-y-3">
              {crewMemberData.recentFlights.map((flight, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">{flight.flightNumber}</p>
                    <p className="text-sm text-gray-600">{flight.route} • {flight.date}</p>
                  </div>
                  <div className="text-right">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(flight.status)}`}>
                      {flight.status}
                    </div>
                    
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Schedule */}
          <div className="card-glass">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span className="text-2xl"></span>
              Upcoming Schedule
            </h2>
            <div className="space-y-3">
              {crewMemberData.upcomingSchedule.map((schedule, index) => (
                <div key={index} className="flex items-center justify-between p-3 border-l-4 border-l-indigo-primary bg-indigo-50 rounded-r-lg">
                  <div>
                    <p className="font-semibold text-gray-900">{schedule.date}</p>
                    <p className="text-sm text-gray-600">{schedule.flight} • {schedule.route}</p>
                    {schedule.time !== '-' && <p className="text-xs text-gray-500">Departure: {schedule.time}</p>}
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(schedule.status)}`}>
                    {schedule.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card-glass">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="text-2xl"></span>
            Notifications
          </h2>
          <div className="space-y-3">
            {crewMemberData.notifications.map((notification) => (
              <div key={notification.id} className={`p-4 border-l-4 rounded-r-lg ${getPriorityColor(notification.priority)}`}>
                <div className="flex items-center justify-between">
                  <p className="text-gray-900 font-medium">{notification.message}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    notification.priority === 'high' ? 'bg-red-100 text-red-800' :
                    notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {notification.priority.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        
        </div>

      
    </Layout>
  );
};

export default Crew_Dashboard;
