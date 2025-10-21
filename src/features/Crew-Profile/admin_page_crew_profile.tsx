import React, { useState, useEffect } from 'react';
import {
  Phone, Mail, Calendar, User, Users, MapPin,
  GraduationCap, Briefcase, Flag, Baby, Search,
  TrendingUp, Award, AlertCircle, Target, Star,
  Plane, Activity
} from 'lucide-react';
import Layout from "../../components/Layout";

const crewDatabase = {
  neha: {
    photo: 'https://randomuser.me/api/portraits/women/45.jpg',
    name: 'Neha Verma',
    status: 'Active',
    iga: 'IGA67890',
    designation: 'Cabin Crew',
    dob: '1992-04-10',
    aircraftType: 'Airbus A320',
    category: 'Cabin Attendant',
    department: 'Inflight Services',
    base: 'Mumbai',
    doj: '2016-08-01',
    dor: '2042-04-10',
    maritalStatus: 'Single',
    children: '0',
    contactNumber: '+91-9988776655',
    personalEmail: 'neha.verma@indigo.in',
    nextToKin: 'Anita Verma (Mother)',
    education: 'Diploma in Hospitality',
    manager: 'Anjali Singh',
    nationality: 'Indian',
    gender: 'Female',
    documents: 'Certified in Emergency Procedures, First Aid, CRM',
    documentsList: [
      { title: 'Certified in Emergency Procedures', fileUrl: '/documents/neha/emergency_procedures.pdf' },
      { title: 'First Aid', fileUrl: '/documents/neha/first_aid.pdf' },
      { title: 'CRM', fileUrl: '/documents/neha/crm.pdf' }
    ],
    history: 'Promoted to Senior Cabin Crew in 2021. Transferred from Delhi to Mumbai base in 2019.',
    leaves: 'Data From CLMS will be Shown here.',
    nps: 'Data form NPS will be come here'
  },
  riya: {
    photo: 'https://randomuser.me/api/portraits/women/26.jpg',
    name: 'Riya Singh',
    status: 'Active',
    iga: 'IGA45218',
    designation: 'Senior Cabin Crew',
    dob: '1990-03-12',
    aircraftType: 'A320 / A321',
    category: 'Cabin Crew',
    department: 'Inflight Services',
    base: 'DXB',
    doj: '2014-08-05',
    dor: '--',
    maritalStatus: 'Married',
    children: '1',
    contactNumber: '+971 50 123 4567',
    personalEmail: 'aisha.khan@example.com',
    nextToKin: 'Omar Khan (Husband)',
    education: 'B.A Hospitality Management',
    manager: 'Sara Al Farsi',
    nationality: 'Emirati',
    gender: 'Female',
    documents: 'Advanced Safety Training, CRM, First Aid',
    documentsList: [
      { title: 'Advanced Safety Training', fileUrl: '/documents/riya/advanced_safety_training.pdf' },
      { title: 'CRM', fileUrl: '/documents/riya/crm.pdf' },
      { title: 'First Aid', fileUrl: '/documents/riya/first_aid.pdf' }
    ],
    history: 'Joined DXB base in 2014. Promoted in 2020.',
    leaves: 'Data From CLMS will be Shown here.',
    nps: 'Data form NPS will be Shown here.'
  },
  sonam: {
    photo: 'https://randomuser.me/api/portraits/women/60.jpg',
    name: 'Sonam Singh',
    status: 'Active',
    iga: 'IGA99887',
    designation: 'Cabin Crew',
    dob: '1995-11-05',
    aircraftType: 'A321',
    category: 'Cabin Attendant',
    department: 'Inflight Services',
    base: 'Bangalore',
    doj: '2018-03-15',
    dor: '--',
    maritalStatus: 'Single',
    children: '0',
    contactNumber: '+91-9123456789',
    personalEmail: 'meera.joshi@indigo.in',
    nextToKin: 'Sunita Joshi (Mother)',
    education: 'B.Sc in Travel & Tourism',
    manager: 'Rohit Nair',
    nationality: 'Indian',
    gender: 'Female',
    documents: 'Emergency Procedures, CRM, First Aid',
    documentsList: [
      { title: 'Emergency Procedures', fileUrl: '/documents/sonam/emergency_procedures.pdf' },
      { title: 'CRM', fileUrl: '/documents/sonam/crm.pdf' },
      { title: 'First Aid', fileUrl: '/documents/sonam/first_aid.pdf' }
    ],
    history: 'Joined Bangalore base in 2018. Awarded Best Crew in 2022.',
    leaves: 'Data From CLMS will be Shown here.',
    nps: 'Data form NPS will be come here.'
  },
  shreya: {
    photo: 'https://randomuser.me/api/portraits/women/32.jpg',
    name: 'Shreya Kumar',
    status: 'Active',
    iga: 'IGA33445',
    designation: 'Cabin Crew',
    dob: '1993-06-18',
    aircraftType: 'Airbus A320',
    category: 'Cabin Attendant',
    department: 'Inflight Services',
    base: 'Hyderabad',
    doj: '2017-09-01',
    dor: '--',
    maritalStatus: 'Single',
    children: '0',
    contactNumber: '+91-9001234567',
    personalEmail: 'shreyakumar@indigo.in',
    nextToKin: 'Ankita Kumar (Sister)',
    education: 'Diploma in Aviation & Hospitality',
    manager: 'Nikita Rao',
    nationality: 'Indian',
    gender: 'Female',
    documents: 'Safety & Emergency Training, CRM, First Aid',
    documentsList: [
      { title: 'Safety & Emergency Training', fileUrl: '/documents/shreya/safety_emergency_training.pdf' },
      { title: 'CRM', fileUrl: '/documents/shreya/crm.pdf' },
      { title: 'First Aid', fileUrl: '/documents/shreya/first_aid.pdf' }
    ],
    history: 'Joined Hyderabad base in 2017. Participated in international crew exchange program in 2023.',
    leaves: 'Data From CLMS will be Shown here.',
    nps: 'Data form NPS will be come here.'
  }
};

interface InfoItemProps {
  icon: React.ComponentType<any>;
  label: string;
  value: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon: Icon, label, value }) => (
  <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
    <div className="flex items-center text-sm text-gray-600 mb-1">
      <Icon className="w-4 h-4 mr-2 text-indigo-primary" />
      {label}
    </div>
    <div className="text-sm font-semibold text-gray-900">{value}</div>
  </div>
);

const CrewInfo: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedCrew, setSelectedCrew] = useState<typeof crewDatabase.shreya | null>(crewDatabase.shreya);
  const [recentSearches, setRecentSearches] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  useEffect(() => {
    const savedHistory = localStorage.getItem('crewSearchHistory');
    if (savedHistory) {
      setRecentSearches(JSON.parse(savedHistory));
    }
  }, []);



  const handleSearch = () => {
    const input = query.toLowerCase().trim();
    const foundCrew = Object.values(crewDatabase).find(
      crew =>
        crew.name.toLowerCase().includes(input) ||
        crew.iga.toLowerCase() === input
    );

    if (foundCrew) {
      setSelectedCrew(foundCrew);


      const existing = recentSearches.find(item => item.iga === foundCrew.iga);
      const updatedHistory = existing
        ? recentSearches
        : [foundCrew, ...recentSearches.slice(0, 4)];

      setRecentSearches(updatedHistory);
      localStorage.setItem('crewSearchHistory', JSON.stringify(updatedHistory));
    } else {
      setSelectedCrew(null);
      alert('Crew member not found. Please check the name or IGA code.');
    }
  };

  const getDesignationInfo = (level: string) => {
    const info: Record<string, { description: string; suggestion: string }> = {
      'Cabin Attendant': {
        description: 'Entry-level role focused on safety and service.',
        suggestion: 'Complete basic training and gain flight experience.'
      },
      'Cabin Crew': {
        description: 'Handles passenger needs and ensures safety.',
        suggestion: 'Maintain performance and complete CRM certification.'
      },
      'Senior Cabin Crew': {
        description: 'Leads junior crew and manages in-flight operations.',
        suggestion: 'Demonstrate leadership and pass advanced safety training.'
      },
      'Lead Cabin Crew': {
        description: 'Supervises entire cabin team and coordinates with cockpit.',
        suggestion: 'Excel in evaluations and mentor junior staff.'
      }
    };
    return info[level] || { description: '', suggestion: '' };
  };

  const renderReportInsights = () => {
    if (!selectedReport || !selectedCrew) return null;

    const reportData: Record<string, { title: string; points: string[] }> = {
      flight: {
        title: 'Flight Report Insights',
        points: [
          'Completed 45 flights in the last quarter',
          'Average turnaround time: 18 minutes',
          'Passenger satisfaction score: 4.7/5',
          'Zero safety violations reported'
        ]
      },
      grooming: {
        title: 'Grooming Report Insights',
        points: [
          'Consistently meets grooming standards',
          'Received 3 compliments from passengers',
          'Uniform compliance: 100%',
          'Hair & makeup audit score: Excellent'
        ]
      }
    };

    const data = reportData[selectedReport];

    return (
      <div className="card-glass shadow-md border border-blue-200 animate-fade-in-up mb-6">
        <div className="p-4">
          <h3 className="text-lg font-semibold text-blue-700 mb-3 flex items-center gap-2">
            {selectedReport === 'flight' ? <Plane className="w-5 h-5" /> : <User className="w-5 h-5" />}
            {data.title}
          </h3>
          <div className="space-y-2">
            {data.points.map((point, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout userRole="Admin" onLogout={handleLogout}>
      <div className="space-y-6">
        {/* Header Card */}
        <div className="card-glass shadow-indigo border border-indigo-100">
          <div className="p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-gradient rounded-xl flex items-center justify-center shadow-indigo">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 mb-1">
                    Cabin Crew Information
                  </h1>
                  <p className="text-sm text-gray-600">
                    Review and manage crew profiles and performance
                  </p>
                </div>
              </div>

              {/* Search Section */}
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"/>
                  <input
                    type="text"
                    placeholder="Search by name or IGA code..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="btn-indigo px-4 py-2"
                >
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Crew Profile Summary */}
        {selectedCrew && (
          <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Profile Picture */}
                <div className="flex-shrink-0">
                  <div className="relative">
                    <img
                      src={selectedCrew.photo}
                      alt={selectedCrew.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-indigo-200 shadow-lg"
                    />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                </div>

                {/* Basic Info */}
                <div className="flex-1">
                  <div className="mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedCrew.name}</h2>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {selectedCrew.iga}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {selectedCrew.designation}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {selectedCrew.base}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <InfoItem icon={Mail} label="Email" value={selectedCrew.personalEmail} />
                    <InfoItem icon={GraduationCap} label="Education" value={selectedCrew.education} />
                    <InfoItem icon={Plane} label="Aircraft Type" value={selectedCrew.aircraftType} />
                    <InfoItem icon={Calendar} label="Date of Joining" value={selectedCrew.doj} />
                  </div>
                </div>

                {/* Insights Panel */}
                <div className="lg:w-80">
                  <div className="card-glass bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 h-full">
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-indigo-primary" />
                        Quick Insights
                      </h3>
                      
                      <div className="space-y-3">
                        <button
                          onClick={() => setSelectedReport('flight')}
                          className="w-full p-3 bg-white rounded-xl border border-indigo-200 hover:border-indigo-400 transition-all duration-300 hover:shadow-md text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                              <Plane className="w-4 h-4 text-indigo-primary" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">Flight Reports</div>
                              <div className="text-xs text-gray-500">Performance insights</div>
                            </div>
                          </div>
                        </button>

                        <button
                          onClick={() => setSelectedReport('grooming')}
                          className="w-full p-3 bg-white rounded-xl border border-indigo-200 hover:border-indigo-400 transition-all duration-300 hover:shadow-md text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                              <Star className="w-4 h-4 text-purple-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">Grooming Report</div>
                              <div className="text-xs text-gray-500">Compliance status</div>
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Report Insights */}
        {renderReportInsights()}

        {/* Career Progression */}
        {selectedCrew && (
          <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up" style={{animationDelay: '200ms'}}>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-primary" />
                Career Progression Tracker
              </h3>
              
              <div className="flex items-center justify-between relative">
                {['Cabin Attendant', 'Cabin Crew', 'Senior Cabin Crew', 'Lead Cabin Crew'].map((level, index, arr) => {
                  const isCurrent = selectedCrew.designation.toLowerCase().includes(level.toLowerCase());
                  const isCompleted = arr.slice(0, index).some(prevLevel => 
                    selectedCrew.designation.toLowerCase().includes(prevLevel.toLowerCase())
                  );
                  
                  return (
                    <div key={level} className="relative flex flex-col items-center group">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                          isCurrent 
                            ? 'bg-indigo-gradient text-white shadow-indigo transform scale-110' 
                            : isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-300 text-gray-600'
                        }`}
                      >
                        {index + 1}
                      </div>
                      
                      <div className="mt-3 text-xs text-center w-20 font-medium text-gray-700">
                        {level}
                      </div>
                      
                      {index < arr.length - 1 && (
                        <div className={`absolute top-6 left-12 w-16 h-0.5 ${
                          isCompleted || isCurrent ? 'bg-indigo-primary' : 'bg-gray-300'
                        }`} />
                      )}
                      
                      {/* Tooltip */}
                      <div className="absolute bottom-20 w-64 p-4 bg-white border border-gray-300 rounded-xl shadow-lg text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none">
                        <div className="font-semibold text-gray-900 mb-2">{level}</div>
                        <p className="text-gray-600 mb-2">{getDesignationInfo(level).description}</p>
                        <p className="text-indigo-primary text-xs">
                          <strong>Suggestion:</strong> {getDesignationInfo(level).suggestion}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Performance Analysis */}
        {selectedCrew && (
          <div className="card-glass shadow-md border border-gray-200 animate-fade-in-up" style={{animationDelay: '400ms'}}>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-primary" />
                Performance Analysis
              </h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Strengths */}
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <h4 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 text-sm">✓</span>
                    </div>
                    Strengths
                  </h4>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      Consistently maintains high grooming standards
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      Positive passenger feedback on hospitality
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      Completed all mandatory safety certifications
                    </li>
                  </ul>
                </div>

                {/* Areas to Improve */}
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <h4 className="font-semibold text-orange-700 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    Areas to Improve
                  </h4>
                  <ul className="space-y-2 text-sm text-orange-800">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      Enhance leadership skills for future senior roles
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      Participate in more cross-base crew exchange programs
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      Improve turnaround efficiency during short-haul flights
                    </li>
                  </ul>
                </div>

                {/* Suggestions */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <h4 className="font-semibold text-blue-700 mb-3 flex items-center gap-2">
                    <Target className="w-5 h-5 text-blue-600" />
                    Suggestions
                  </h4>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      Enroll in advanced CRM and leadership workshops
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      Request feedback from senior crew and base manager
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      Volunteer for special assignments or training sessions
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CrewInfo;
