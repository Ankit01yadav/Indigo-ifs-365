export interface FlightReport {
  flightNumber: string;
  date: string;
  route: string;
  duration: string;
  aircraft: string;
  status: "Completed" | "Delayed" | "Cancelled";
  remarks: string;
  paxCount: number;
  onTimePerformance: "On Time" | "Delayed" | "Early";
}
