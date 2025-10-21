// types/vip-passengers.ts
export interface PassengerDetails {
  "Seat Number": string;
  Details: string;
  "Sentiment Addressal": string | null;
  "Personalised Greeting": string | null;
  "Acknowledgement of Services": string | null;
  "Seat Upgrades": string | null;
  "Class Upgrades": string | null;
  "Complimentary Meals": string | null;
  badge_data: {
    LOYALTY_TIER: string;
    HOTELCUSTOMER: number;
    PROMOTER: number;
    DETRACTOR: number;
    PASSIVE: number;
    DOCTOR_NURSE_AVAILABLE: number;
    DEFENSE_AVAILABLE: number;
    CorporateTraveller: number;
    AttentionCustomer: number;
    FrequentFlyer: number;
    HighSpender: number;
    AgeGroup: string;
  };
}

export interface PassengerIcon {
  src: string;
  label: string;
}

export interface PassengerCard {
  name: string;
  seat: string;
  tier: string;
  details: string;
  icons: PassengerIcon[]; // Updated to use PassengerIcon[]
  passengerNum: number;
  fullDetails: PassengerDetails;
}

export interface FlightData {
  flightNumber: string;
  time: string;
  date: string;
  aircraft: string;
  route: string;
  passengers: PassengerCard[];
}
