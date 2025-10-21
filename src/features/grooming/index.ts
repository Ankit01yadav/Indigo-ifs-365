// Export barrel for the grooming feature
export { default as GroomingPage } from './pages/GroomingPage';
export { default as GroomingCard } from './components/GroomingCard';
export { default as UnifiedCheck } from './components/UnifiedCheck';
export { default as UploadVideo } from './components/UploadVideo';

// Export hooks
export { useGroomingAssessment } from './hooks/useGroomingAssessment';

// Export types
export type {
  GroomingReport,
  GroomingCardProps,
  UnifiedCheckProps,
  UploadVideoProps,
  GroomingAssessmentResult,
  LivenessActions,
  CameraBaselines,
  AssessmentStatus,
  GroomingStats
} from './types';

// Export utilities
export {
  calculateGroomingStats,
  formatDate,
  formatDateTime,
  getScoreColor,
  getScoreBgColor,
  sortReportsByDate,
  filterReportsByStatus,
  generateMockReports,
  apiConfig,
  getApiUrl
} from './utils/groomingHelpers';

// Default export for convenience
export { default } from './pages/GroomingPage';
