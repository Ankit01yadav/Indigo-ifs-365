export interface CrewMember {
  id: string;
  name: string;
  employeeId: string;
  base: string;
  position: "Captain" | "First Officer" | "Senior Cabin Crew" | "Junior Cabin Crew";
  contactNumber: string;
  email: string;
  joinDate: string;
  flightHours: number;
  certifications: string[];
  languages: string[];
  photo: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
  address: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  medicalCertificate: {
    validUntil: string;
    lastCheckup: string;
  };
  training: {
    lastSafetyTraining: string;
    nextDue: string;
    certifiedRoutes: string[];
  };
}
