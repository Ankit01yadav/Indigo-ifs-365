import React, { useState, useEffect } from 'react';
import GroomingCard from '../components/GroomingCard';
import UnifiedCheck from '../components/UnifiedCheck';
import UploadVideo from '../components/UploadVideo';
import { GroomingReport, GroomingStats } from '../types';
import Layout from '../../../components/Layout';
import { 
  generateMockReports, 
  calculateGroomingStats, 
  sortReportsByDate,
  filterReportsByStatus 
} from '../utils/groomingHelpers';
// import { Layout } from 'lucide-react';

type ViewMode = 'reports' | 'assessment' | 'upload';

const GroomingPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('reports');
  const [reports, setReports] = useState<GroomingReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<GroomingReport[]>([]);
  const [stats, setStats] = useState<GroomingStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<GroomingReport | null>(null);
  
  // Crew data from profile (Priya Sharma)
  const crewData = {
    name: "Priya Sharma",
    igaCode: "6E-CC-2019-0154"
  };

  // Load initial data
  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const mockReports = generateMockReports(6);
        // Update mock data to use Priya's info
        const updatedReports = mockReports.map(report => ({
          ...report,
          crewName: crewData.name,
          igaCode: crewData.igaCode
        }));
        setReports(sortReportsByDate(updatedReports));
        setStats(calculateGroomingStats(updatedReports));
      } catch (error) {
        console.error('Failed to load grooming reports:', error);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  // Apply filters and search
  useEffect(() => {
    let filtered = filterReportsByStatus(reports, selectedFilter);
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(report => 
        report.inspector.toLowerCase().includes(query) ||
        report.feedback.toLowerCase().includes(query) ||
        report.date.toLowerCase().includes(query)
      );
    }
    
    setFilteredReports(filtered);
  }, [reports, selectedFilter, searchQuery]);

  const handleAssessmentComplete = (result?: any) => {
    if (result) {
      const newReport: GroomingReport = {
        id: `new-${Date.now()}`,
        date: new Date().toLocaleDateString('en-US', { 
          day: '2-digit', 
          month: '2-digit', 
          year: '2-digit' 
        }),
        inspector: 'AI System',
        status: result.assessment === 'COMPLIANT' ? 'Compliant' : 'Non-Compliant',
        overallScore: Math.round((result.score / 10) * 100),
        categories: {
          uniform: Math.round((result.scores.uniform / 3) * 100),
          hygiene: Math.round((result.scores.hairstyle / 2) * 100),
          appearance: Math.round((result.scores.makeup / 2) * 100),
          attitude: Math.round((result.scores.accessories / 2) * 100)
        },
        feedback: result.issues?.length > 0 
          ? `Issues found: ${result.issues.slice(0, 2).join(', ')}` 
          : 'AI assessment completed successfully',
        assessment: result.assessment,
        scores: result.scores,
        issues: result.issues || [],
        recommendations: result.recommendations || [],
        crewName: crewData.name,
        igaCode: crewData.igaCode,
        mode: 'photo',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedReports = [newReport, ...reports];
      setReports(updatedReports);
      setStats(calculateGroomingStats(updatedReports));
    }
    
    setViewMode('reports');
  };

  const handleViewDetails = (report: GroomingReport) => {
    setSelectedReport(report);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-12">
          <div className="flex flex-col items-center gap-6">
            <div className="relative w-16 h-16">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-[#000099]"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 bg-[#000099] rounded-full animate-pulse"></div>
              </div>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Loading Grooming Reports</h3>
              <p className="text-gray-600 text-sm">Please wait while we fetch your data...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Assessment View
  if (viewMode === 'assessment') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        <div className="p-6">
          <div className="max-w-6xl mx-auto mb-6">
            <button
              onClick={() => setViewMode('reports')}
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2 text-sm font-medium transition-colors duration-300 hover:bg-white hover:shadow-md px-4 py-2 rounded-xl"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Reports
            </button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 mx-auto max-w-6xl">
            <UnifiedCheck 
              crewName={crewData.name}
              igaCode={crewData.igaCode}
              onComplete={handleAssessmentComplete}
              onCancel={() => setViewMode('reports')}
              onUploadVideo={() => setViewMode('upload')}
            />
          </div>
        </div>
      </div>
    );
  }

  // Upload Video View
  if (viewMode === 'upload') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
        <div className="p-6">
          <div className="max-w-6xl mx-auto mb-6">
            <button
              onClick={() => setViewMode('assessment')}
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2 text-sm font-medium transition-colors duration-300 hover:bg-white hover:shadow-md px-4 py-2 rounded-xl"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Assessment
            </button>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 mx-auto max-w-6xl">
            <UploadVideo 
              crewName={crewData.name}
              igaCode={crewData.igaCode}
              onComplete={handleAssessmentComplete}
              onError={(error) => console.error('Upload error:', error)}
            />
          </div>
        </div>
      </div>
    );
  }

  // Reports View (Default) - REMOVED Upload Video Button
  return (
    <Layout>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/50">
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8" 
               style={{animation: 'fadeInUp 0.8s ease-out'}}>
            <div className="mb-6 lg:mb-0">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Grooming Assessment Center
              </h1>
              <p className="text-gray-600 text-sm">
                AI-powered grooming evaluations and compliance tracking
              </p>
              <div className="mt-2 text-xs text-gray-500">
                Crew: <span className="font-semibold">{crewData.name}</span> • 
                IGA: <span className="font-semibold">{crewData.igaCode}</span>
              </div>
            </div>
            
            {/* Action Button - Only Start Live Assessment */}
            <div className="flex">
              <button
                onClick={() => setViewMode('assessment')}
                className="bg-gradient-to-r from-[#000099] to-blue-800 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                Start Live Assessment
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                {
                  title: 'Total Assessments',
                  value: stats.total,
                  bgColor: 'from-blue-50 to-blue-100'
                },
                {
                  title: 'Compliant',
                  value: stats.compliant,
                  bgColor: 'from-green-50 to-green-100'
                },
                {
                  title: 'Non-Compliant',
                  value: stats.nonCompliant,
                  bgColor: 'from-red-50 to-red-100'
                },
                {
                  title: 'Average Score',
                  value: `${stats.averageScore}%`,
                  bgColor: 'from-blue-50 to-indigo-100'
                }
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className={`bg-gradient-to-br ${stat.bgColor} rounded-2xl p-6 border border-white shadow-lg hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 cursor-pointer`}
                  style={{animation: `fadeInUp 0.8s ease-out ${idx * 100}ms both`}}
                >
                  <div className="text-center">
                    <div className="text-3xl font-bold mb-1 text-[#000099]">
                      {stat.value}
                    </div>
                    <div className="text-gray-700 text-sm font-medium">{stat.title}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Search and Filter Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8"
               style={{animation: 'fadeInUp 0.8s ease-out 400ms both'}}>
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by inspector, feedback, or date..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-[#000099] focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="lg:w-48">
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-[#000099] bg-white transition-all duration-300"
                >
                  <option value="all">All Status</option>
                  <option value="compliant">Compliant</option>
                  <option value="non-compliant">Non-Compliant</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">{filteredReports.length}</span> of{' '}
                <span className="font-medium">{reports.length}</span> reports
              </div>
            </div>
          </div>

          {/* Reports Grid */}
          <div className="space-y-6">
            {filteredReports.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-12 text-center">
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Reports Found</h3>
                <p className="text-gray-600 text-sm mb-6">
                  {searchQuery || selectedFilter !== 'all' 
                    ? 'Try adjusting your search criteria or filters'
                    : 'No grooming reports available yet'}
                </p>
                {!searchQuery && selectedFilter === 'all' && (
                  <button
                    onClick={() => setViewMode('assessment')}
                    className="bg-[#000099] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors duration-300"
                  >
                    Start Your First Assessment
                  </button>
                )}
              </div>
            ) : (
              filteredReports.map((report, idx) => (
                <GroomingCard
                  key={report.id}
                  report={report}
                  index={idx}
                  onViewDetails={handleViewDetails}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Report Detail Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Assessment Details</h3>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-6">
              <GroomingCard report={selectedReport} index={0} />
            </div>
          </div>
        </div>
      )}
    </div>
    </Layout>
  );
};

export default GroomingPage;
