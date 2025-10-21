export interface VIPCustomer {
  name: string;
  tier: "Gold" | "Platinum" | "Diamond";
  flightNumber: string;
  route: string;
  date: string;
  seatNumber: string;
  preferences: string[];
  specialRequests: string;
  lastFlightFeedback: number;
}

export interface PassengerCard {
  seat: string;
  passengerNum: number;
  name: string;
  tier: string;
  icons: string[];
  details: string;
}

export interface FlightData {
  flightNumber: string;
  time: string;
  aircraft: string;
  route: string;
  date: string;
  passengers: PassengerCard[];
}
