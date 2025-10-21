//scr/data/mockData.ts
import { CrewMember } from '../types/crew';
import { FlightReport } from '../types/flight';
// import { GroomingReport } from '../types/grooming';
import { FlightData } from '../types/passenger';

interface VIPCustomer {
  name: string;
  tier: string;
  flightNumber: string;
  route: string;
  date: string;
  seatNumber: string;
  preferences: string[];
  specialRequests: string;
  lastFlightFeedback: number;
}

export const mockCrewMember: CrewMember = {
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
  }
};

export const mockFlightReports: FlightReport[] = [
  { 
    flightNumber: "6E-123", 
    date: "05-10-2025", 
    route: "DEL-BOM", 
    duration: "2h 15m", 
    aircraft: "A320", 
    status: "Completed", 
    remarks: "Smooth flight, excellent service delivery",
    paxCount: 180,
    onTimePerformance: "On Time"
  },
  { 
    flightNumber: "6E-456", 
    date: "04-10-2025", 
    route: "BOM-DEL", 
    duration: "2h 10m", 
    aircraft: "A320", 
    status: "Completed", 
    remarks: "Minor turbulence, handled well",
    paxCount: 165,
    onTimePerformance: "Delayed"
  },
  { 
    flightNumber: "6E-789", 
    date: "03-10-2025", 
    route: "DEL-BLR", 
    duration: "2h 45m", 
    aircraft: "A321", 
    status: "Completed", 
    remarks: "Weather delay, managed passenger expectations",
    paxCount: 220,
    onTimePerformance: "Delayed"
  }
];



export const mockVIPCustomers: VIPCustomer[] = [
  {
    name: "Mr. Rajesh Khanna",
    tier: "Diamond",
    flightNumber: "6E-234",
    route: "DEL-CCU",
    date: "07-10-2025",
    seatNumber: "1A",
    preferences: ["Vegetarian Meal", "Extra Cushion", "Newspaper - Economic Times"],
    specialRequests: "Prefers aisle seat, requires assistance with carry-on",
    lastFlightFeedback: 5
  },
  {
    name: "Ms. Anita Desai",
    tier: "Platinum",
    flightNumber: "6E-234",
    route: "DEL-CCU",
    date: "07-10-2025",
    seatNumber: "2B",
    preferences: ["Jain Meal", "Hot Towel", "Extra Blanket"],
    specialRequests: "Requires wheelchair assistance, prefers window seat",
    lastFlightFeedback: 4
  },
  {
    name: "Dr. Vikram Singh",
    tier: "Gold",
    flightNumber: "6E-567",
    route: "CCU-DEL",
    date: "08-10-2025",
    seatNumber: "1B",
    preferences: ["Continental Breakfast", "Coffee", "Business Magazine"],
    specialRequests: "Medical professional - may need priority deplaning",
    lastFlightFeedback: 5
  },
  {
    name: "Mrs. Preethi Nair",
    tier: "Diamond",
    flightNumber: "6E-567",
    route: "CCU-DEL",
    date: "08-10-2025",
    seatNumber: "1A",
    preferences: ["South Indian Meal", "Coconut Water", "Regional Newspaper"],
    specialRequests: "Frequent flyer - prefers no disturbance during flight",
    lastFlightFeedback: 4
  },
  {
    name: "Mr. Arjun Mehta",
    tier: "Platinum",
    flightNumber: "6E-789",
    route: "DEL-BOM",
    date: "09-10-2025",
    seatNumber: "2A",
    preferences: ["Gujarati Thali", "Buttermilk", "Financial Times"],
    specialRequests: "Business traveler - needs receipt immediately after flight",
    lastFlightFeedback: 5
  }
];

export const mockFlightData: FlightData[] = [
  {
    flightNumber: "Flight 2092",
    time: "05:30",
    aircraft: "A320",
    route: "DEL → BBI",
    date: "2025-10-06",
    passengers: [
      { 
        seat: "19F", 
        passengerNum: 1,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 1",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "Corporate Traveller, Frequent Flyer"
      },
      { 
        seat: "28D", 
        passengerNum: 2,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "Corporate Traveller, Frequent Flyer"
      },
      { 
        seat: "5C", 
        passengerNum: 3,
        name: "Solo traveller on a Saver fare",
        tier: "Blu 3",
        icons: ["🎧", "⚠️", "💼"],
        details: "Saver Fare"
      },
      { 
        seat: "21B", 
        passengerNum: 4,
        name: "Companion travellers on a SME fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "SME Fare, Companion"
      },
      { 
        seat: "26A", 
        passengerNum: 5,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "Corporate Traveller"
      },
      { 
        seat: "5D", 
        passengerNum: 6,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "Corporate Traveller"
      },
      { 
        seat: "29F", 
        passengerNum: 7,
        name: "Solo traveller on a Saver fare",
        tier: "Blu 2",
        icons: ["🎧", "⚠️", "💼"],
        details: "Saver Fare"
      },
      { 
        seat: "89A", 
        passengerNum: 8,
        name: "Solo traveller on a SME fare",
        tier: "Blu 3",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "SME Fare"
      },
      { 
        seat: "12E", 
        passengerNum: 9,
        name: "Solo traveller on a Saver fare",
        tier: "Blu 1",
        icons: ["🎧", "⚠️"],
        details: "Saver Fare"
      },
      { 
        seat: "10F", 
        passengerNum: 10,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 3",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "Corporate Traveller"
      }
    ]
  },
  {
    flightNumber: "Flight 2025",
    time: "05:30",
    aircraft: "A320",
    route: "DEL → BBI",
    date: "2025-10-06",
    passengers: [
      { 
        seat: "19F", 
        passengerNum: 1,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 1",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "Corporate Traveller"
      },
      { 
        seat: "28D", 
        passengerNum: 2,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "Corporate Traveller"
      },
      { 
        seat: "5C", 
        passengerNum: 3,
        name: "Solo traveller on a Saver fare",
        tier: "Blu 1",
        icons: ["🎧", "⚠️", "💼"],
        details: "Saver Fare"
      },
      { 
        seat: "21B", 
        passengerNum: 4,
        name: "Companion travellers on a SME fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "SME Fare"
      },
      { 
        seat: "26A", 
        passengerNum: 5,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️", "💼"],
        details: "Corporate Traveller"
      },
      { 
        seat: "5D", 
        passengerNum: 6,
        name: "Solo traveller on a Corporate fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "Corporate Traveller"
      },
      { 
        seat: "29A", 
        passengerNum: 7,
        name: "Solo traveller on a SME fare",
        tier: "Blu 2",
        icons: ["💼", "🎧", "⚠️"],
        details: "SME Fare"
      },
      { 
        seat: "12E", 
        passengerNum: 8,
        name: "Solo traveller on a Saver fare",
        tier: "Blu 3",
        icons: ["🎧", "⚠️"],
        details: "Saver Fare"
      }
    ]
  }
];
