import React, { useState } from 'react';
import Layout from '../../components/Layout';

// Dummy crew member data
const crewMemberData = {
  id: "IGA001",
  name: "Priya Sharma",
  employeeId: "6E-CC-2019-0154",
  base: "Delhi (DEL)",
  position: "Senior Cabin Crew",
  contactNumber: "+91-9876543210",
  email: "priya.sharma@goindigo.in",
  joinDate: "15-03-2019",
  flightHours: 2850,
  certifications: ["Basic Safety Training", "Cabin Crew Attestation", "First Aid", "Fire Fighting"],
  languages: ["English", "Hindi", "Punjabi"],
  photo: "/assets/crew/airhostess.png",
  emergencyContact: {
    name: "Rajesh Sharma",
    relation: "Father",
    phone: "+91-9876543211"
  },
  address: "Flat 302, Sunshine Apartments, Sector 15, Gurgaon, Haryana - 122001",
  dateOfBirth: "12-07-1995",
  nationality: "Indian",
  passportNumber: "M8765432",
  medicalCertificate: {
    validUntil: "31-12-2025",
    lastCheckup: "15-01-2025"
  },
  training: {
    lastSafetyTraining: "10-09-2024",
    nextDue: "10-09-2025",
    certifiedRoutes: ["Domestic", "International Short Haul"]
  },
  performance: {
    totalFlights: 485,
    rating: 4.8,
    onTimePercentage: 96.5,
    customerFeedback: 4.7
  }
};

const CrewProfile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('personal');

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const personalData = [
    { label: "Employee ID", value: crewMemberData.employeeId },
    { label: "Full Name", value: crewMemberData.name },
    { label: "Date of Birth", value: crewMemberData.dateOfBirth },
    { label: "Nationality", value: crewMemberData.nationality },
    { label: "Join Date", value: crewMemberData.joinDate },
    { label: "Base Location", value: crewMemberData.base },
    { label: "Position", value: crewMemberData.position },
    { label: "Passport Number", value: crewMemberData.passportNumber }
  ];

  const contactData = [
    { label: "Phone Number", value: crewMemberData.contactNumber },
    { label: "Email Address", value: crewMemberData.email },
    { label: "Address", value: crewMemberData.address },
    { label: "Emergency Contact Name", value: crewMemberData.emergencyContact.name },
    { label: "Emergency Contact Relation", value: crewMemberData.emergencyContact.relation },
    { label: "Emergency Contact Phone", value: crewMemberData.emergencyContact.phone }
  ];

  const professionalData = [
    { label: "Total Flight Hours", value: `${crewMemberData.flightHours} hours` },
    { label: "Total Flights", value: `${crewMemberData.performance.totalFlights} flights` },
    { label: "Overall Rating", value: `${crewMemberData.performance.rating}/5.0` },
    { label: "Customer Feedback", value: `${crewMemberData.performance.customerFeedback}/5.0` },
    { label: "Last Safety Training", value: crewMemberData.training.lastSafetyTraining },
    { label: "Next Training Due", value: crewMemberData.training.nextDue },
    { label: "Medical Certificate Valid Until", value: crewMemberData.medicalCertificate.validUntil }
  ];

  const tabs = [
    { id: 'personal', label: 'Personal Info', emoji: '', shortLabel: 'Personal' },
    { id: 'contact', label: 'Contact Details', emoji: '', shortLabel: 'Contact' },
    { id: 'professional', label: 'Professional', emoji: '', shortLabel: 'Work' },
    { id: 'skills', label: 'Skills & Certs', emoji: '', shortLabel: 'Skills' }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'personal':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {personalData.map((item, idx) => (
              <div key={idx} className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100 hover:shadow-md transition-all duration-300">
                <div className="flex flex-col">
                  <span className="text-gray-600 text-xs sm:text-sm mb-1">{item.label}</span>
                  <span className="text-gray-900 font-medium text-sm sm:text-base break-words">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'contact':
        return (
          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            {contactData.map((item, idx) => (
              <div key={idx} className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100 hover:shadow-md transition-all duration-300">
                <div className="flex flex-col">
                  <span className="text-gray-600 text-xs sm:text-sm mb-1">{item.label}</span>
                  <span className="text-gray-900 font-medium text-sm sm:text-base break-words">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        );
      
      case 'professional':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {professionalData.map((item, idx) => (
                <div key={idx} className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-lg p-3 sm:p-4 border border-indigo-100">
                  <div className="text-center">
                    <span className="text-lg sm:text-xl lg:text-2xl font-bold text-indigo-primary block break-words">{item.value}</span>
                    <span className="text-gray-600 text-xs sm:text-sm mt-1 block">{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="card-glass">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">Certified Routes</h3>
              <div className="flex flex-wrap gap-2">
                {crewMemberData.training.certifiedRoutes.map((route, idx) => (
                  <span key={idx} className="bg-indigo-100 text-indigo-primary px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                    {route}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'skills':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="card-glass">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">Certifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {crewMemberData.certifications.map((cert, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg gap-2 sm:gap-0">
                    <span className="text-gray-900 font-medium text-sm sm:text-base">{cert}</span>
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium self-start sm:self-auto">
                      Valid
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="card-glass">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">Languages</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {crewMemberData.languages.map((language, idx) => (
                  <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                    <span className="text-blue-700 font-medium text-sm sm:text-base">{language}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="card-glass">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4">Medical Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <span className="text-gray-600 text-xs sm:text-sm block">Last Medical Checkup</span>
                  <span className="text-gray-900 font-medium text-sm sm:text-base">{crewMemberData.medicalCertificate.lastCheckup}</span>
                </div>
                <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg">
                  <span className="text-gray-600 text-xs sm:text-sm block">Certificate Valid Until</span>
                  <span className="text-green-700 font-bold text-sm sm:text-base">{crewMemberData.medicalCertificate.validUntil}</span>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <Layout userRole="Crew" onLogout={handleLogout}>
      <div className="min-h-screen bg-gray-50 p-2 sm:p-4">
        
        {/* Profile Header */}
        <div className="card-glass mb-4 sm:mb-6">
          <div className="text-center">
            <div className="relative inline-block mb-3 sm:mb-4">
              <img
                src={crewMemberData.photo}
                alt={crewMemberData.name}
                className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-xl mx-auto object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) {
                    fallback.classList.remove('hidden');
                  }
                }}
              />
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white shadow-xl mx-auto bg-indigo-gradient flex items-center justify-center hidden">
                <span className="text-white font-bold text-lg sm:text-2xl">
                  {getInitials(crewMemberData.name)}
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-green-400 rounded-full border-2 sm:border-4 border-white shadow-lg flex items-center justify-center">
                <div className="w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full"></div>
              </div>
            </div>
            
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2 px-2">{crewMemberData.name}</h1>
            <p className="text-gray-600 text-base sm:text-lg mb-3 sm:mb-4 px-2">{crewMemberData.position}</p>
            
            {/* Responsive Badge Grid */}
            <div className="grid grid-cols-2 sm:flex sm:justify-center gap-2 sm:gap-4 px-2">
              <div className="bg-indigo-100 text-indigo-primary px-2 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm text-center">
                {crewMemberData.base}
              </div>
              <div className="bg-indigo-100 text-indigo-primary px-2 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm text-center">
                {crewMemberData.flightHours} Hours
              </div>
              <div className="bg-indigo-100 text-indigo-primary px-2 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm text-center">
                {crewMemberData.performance.totalFlights} Flights
              </div>
              <div className="bg-indigo-100 text-indigo-primary px-2 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm text-center">
                {crewMemberData.performance.rating} Rating
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-Optimized Tab Navigation */}
        <div className="card-glass mb-4 sm:mb-6 overflow-hidden">
          <div className="flex overflow-x-auto sm:justify-center gap-1 sm:gap-2 p-2 sm:p-0 scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-shrink-0 px-3 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-300 flex items-center gap-1 sm:gap-2 min-w-0 ${
                  activeTab === tab.id
                    ? 'bg-indigo-gradient text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="text-sm sm:text-lg flex-shrink-0">{tab.emoji}</span>
                <span className="text-xs sm:text-sm lg:hidden">{tab.shortLabel}</span>
                <span className="hidden lg:block text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="card-glass mb-4 sm:mb-6">
          {renderTabContent()}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
          <button className="btn-indigo px-4 sm:px-6 py-3 text-sm sm:text-base w-full sm:w-auto">
            Edit Profile
          </button>
         
        </div>

        {/* Add custom scrollbar styles */}
        <style>{`
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      </div>
    </Layout>
  );
};

export default CrewProfile;
