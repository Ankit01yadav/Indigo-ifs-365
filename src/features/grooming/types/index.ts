export interface GroomingReport {
  id: string;
  date: string;
  inspector: string;
  status: "Compliant" | "Non-Compliant" | "Pending";
  overallScore: number;
  categories: {
    uniform: number;
    hygiene: number;
    appearance: number;
    attitude: number;
  };
  feedback: string;
  assessment?: "COMPLIANT" | "NON-COMPLIANT";
  scores?: {
    uniform: number;
    hairstyle: number;
    makeup: number;
    nails: number;
    accessories: number;
  };
  issues?: string[];
  recommendations?: string[];
  crewName?: string;
  igaCode?: string;
  mode?: "photo" | "video";
  createdAt: string;
  updatedAt: string;
}

export interface GroomingCardProps {
  report: GroomingReport;
  index: number;
  onViewDetails?: (report: GroomingReport) => void;
}

export interface UnifiedCheckProps {
  crewName: string;
  igaCode: string;
  onComplete?: (result?: any) => void;
  onCancel?: () => void;
  onUploadVideo?: () => void;
}

export interface UploadVideoProps {
  crewName: string;
  igaCode: string;
  onComplete?: (result: any) => void;
  onError?: (error: string) => void;
}

export interface GroomingAssessmentResult {
  assessment: "COMPLIANT" | "NON-COMPLIANT";
  score: number;
  scores: {
    uniform: number;
    hairstyle: number;
    makeup: number;
    nails: number;
    accessories: number;
  };
  issues: string[];
  recommendations: string[];
  person: {
    name: string;
    iga_code: string;
  };
}

export interface LivenessActions {
  blink: boolean;
  left: boolean;
  right: boolean;
}

export interface CameraBaselines {
  ear: number | null;
  noseX: number | null;
}

export type AssessmentStatus = 
  | "loading" 
  | "ready" 
  | "detecting" 
  | "choose" 
  | "uploading" 
  | "done" 
  | "error";

export interface GroomingStats {
  total: number;
  compliant: number;
  nonCompliant: number;
  averageScore: number;
  recentAssessments: number;
}
