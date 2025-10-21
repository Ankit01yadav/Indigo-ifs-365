import { GroomingReport, GroomingStats } from '../types';

export const calculateGroomingStats = (reports: GroomingReport[]): GroomingStats => {
  const total = reports.length;
  const compliant = reports.filter(r => r.status === "Compliant").length;
  const nonCompliant = reports.filter(r => r.status === "Non-Compliant").length;
  const averageScore = total > 0 
    ? Math.round(reports.reduce((acc, r) => acc + r.overallScore, 0) / total)
    : 0;
  
  // Count assessments from last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentAssessments = reports.filter(r => 
    new Date(r.createdAt) >= thirtyDaysAgo
  ).length;

  return {
    total,
    compliant,
    nonCompliant,
    averageScore,
    recentAssessments
  };
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit'
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};

export const getScoreColor = (score: number): string => {
  if (score >= 85) return 'text-green-600';
  if (score >= 70) return 'text-yellow-600';
  return 'text-red-600';
};

export const getScoreBgColor = (score: number): string => {
  if (score >= 85) return 'bg-green-50 border-green-200';
  if (score >= 70) return 'bg-yellow-50 border-yellow-200';
  return 'bg-red-50 border-red-200';
};

export const sortReportsByDate = (reports: GroomingReport[]): GroomingReport[] => {
  return [...reports].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const filterReportsByStatus = (
  reports: GroomingReport[], 
  status: string
): GroomingReport[] => {
  if (status === 'all') return reports;
  return reports.filter(r => r.status.toLowerCase() === status.toLowerCase());
};

export const generateMockReports = (count: number = 5): GroomingReport[] => {
  const inspectors = ["Sarah Johnson", "Michael Chen", "Lisa Wong", "David Miller", "Emma Davis"];
  const statuses: Array<"Compliant" | "Non-Compliant"> = ["Compliant", "Non-Compliant"];
  
  return Array.from({ length: count }, (_, i) => {
    const isCompliant = Math.random() > 0.3;
    const baseScore = isCompliant ? 75 + Math.random() * 25 : 40 + Math.random() * 35;
    
    return {
      id: `grooming-${i + 1}`,
      date: formatDate(new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString()),
      inspector: inspectors[Math.floor(Math.random() * inspectors.length)],
      status: isCompliant ? "Compliant" : "Non-Compliant",
      overallScore: Math.round(baseScore),
      categories: {
        uniform: Math.round(baseScore + (Math.random() - 0.5) * 20),
        hygiene: Math.round(baseScore + (Math.random() - 0.5) * 15),
        appearance: Math.round(baseScore + (Math.random() - 0.5) * 18),
        attitude: Math.round(baseScore + (Math.random() - 0.5) * 12)
      },
      feedback: isCompliant 
        ? "Good overall presentation with minor areas for improvement."
        : "Several issues identified that need immediate attention.",
      assessment: isCompliant ? "COMPLIANT" : "NON-COMPLIANT",
      scores: {
        uniform: isCompliant ? 3 : Math.floor(Math.random() * 3),
        hairstyle: isCompliant ? 2 : Math.floor(Math.random() * 2),
        makeup: isCompliant ? 2 : Math.floor(Math.random() * 2),
        nails: isCompliant ? 1 : Math.floor(Math.random() * 2),
        accessories: isCompliant ? 2 : Math.floor(Math.random() * 2)
      },
      issues: isCompliant ? [] : [
        "Uniform maintenance required",
        "Appearance standards not fully met"
      ],
      recommendations: isCompliant ? [
        "Continue maintaining current standards"
      ] : [
        "Review grooming guidelines",
        "Schedule follow-up assessment"
      ],
      crewName: "John Doe",
      igaCode: "IGA12345",
      mode: Math.random() > 0.5 ? "photo" : "video",
      createdAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString()
    };
  });
};

export const apiConfig = {
  baseUrl: ( 'https://6e-ifs-grooming-be-dev.goindigo.in').replace(/\/+$/, ''),
  visionWasmBase:  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm'
};

export const getApiUrl = (path: string): string => {
  return `${apiConfig.baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
};
