import React, { useState, useRef } from 'react';
import { UploadVideoProps, GroomingAssessmentResult } from '../types';
import { getApiUrl } from '../utils/groomingHelpers';
import Layout from '../../../components/Layout';

const UploadVideo: React.FC<UploadVideoProps> = ({ 
  crewName, 
  igaCode, 
  onComplete,
  onError
}) => {
  const [result, setResult] = useState<GroomingAssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      const errorMsg = 'Please select a valid video file';
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      const errorMsg = 'Video file size should be less than 50MB';
      setError(errorMsg);
      if (onError) onError(errorMsg);
      return;
    }

    const formData = new FormData();
    formData.append('video', file);
    formData.append('name', crewName);
    formData.append('iga_code', igaCode);

    setError(null);
    setResult(null);
    setLoading(true);
    setUploadProgress(0);

    try {
      const xhr = new XMLHttpRequest();
      
      // Track upload progress
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      const response = await new Promise<Response>((resolve, reject) => {
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(new Response(xhr.response, {
              status: xhr.status,
              statusText: xhr.statusText
            }));
          } else {
            reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
          }
        };
        
        xhr.onerror = () => reject(new Error('Network error occurred'));
        xhr.ontimeout = () => reject(new Error('Request timeout'));
        
        xhr.open('POST', getApiUrl('/check-grooming-video'));
        xhr.timeout = 120000; // 2 minutes timeout
        xhr.send(formData);
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data || data.status !== 'ok') {
        throw new Error(data?.error || 'Invalid response from server');
      }

      const assessmentResult = data.result;
      setResult(assessmentResult);
      
      if (onComplete) {
        onComplete(assessmentResult);
      }
    } catch (err) {
      console.error('Video upload error:', err);
      const errorMsg = err instanceof Error ? err.message : 'Video upload failed';
      setError(errorMsg);
      if (onError) {
        onError(errorMsg);
      }
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleVideoUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    
    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleVideoUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
           Video Grooming Assessment
        </h2>
        <p className="text-gray-600 text-sm">
          Upload a video for AI-powered grooming evaluation
        </p>
      </div>

      {/* Crew Information */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 mb-8 border border-blue-200">
        <div className="flex justify-center items-center gap-6">
          <div className="text-center">
            <div className="text-blue-900 font-bold text-lg">{crewName}</div>
            <div className="text-blue-700 text-sm">Crew Member</div>
          </div>
          <div className="w-px h-12 bg-blue-300"></div>
          <div className="text-center">
            <div className="text-blue-900 font-bold text-lg">{igaCode}</div>
            <div className="text-blue-700 text-sm">IGA Code</div>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        accept="video/*"
        ref={fileInputRef}
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Upload Area */}
      {!loading && !result && (
        <div className="mb-8">
          <div
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer transform hover:scale-[1.02] ${
              dragOver
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center gap-6">
              {/* Upload Icon */}
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>

              {/* Upload Text */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {dragOver ? 'Drop your video here' : 'Upload Grooming Video'}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Drag and drop a video file here, or click to browse
                </p>
                <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
                  <span>Supported: MP4, WebM, AVI, MOV</span>
                  <span>Max size: 50MB</span>
                  <span>Duration: Up to 2 minutes</span>
                </div>
              </div>

              {/* Upload Button */}
              <button
                className="bg-gradient-to-r from-blue-900 to-blue-700 text-white px-8 py-4 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                 Choose Video File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-12 mb-8">
          <div className="flex flex-col items-center gap-6">
            {/* Progress Circle */}
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-gray-200"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - uploadProgress / 100)}`}
                  className="text-blue-600 transition-all duration-300"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-blue-600 font-bold text-lg">
                  {Math.round(uploadProgress)}%
                </span>
              </div>
            </div>

            {/* Loading Text */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                🔄 Processing Your Video
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                {uploadProgress < 100 
                  ? 'Uploading video...' 
                  : 'Analyzing grooming standards...'}
              </p>
              <div className="flex items-center justify-center gap-2 text-gray-500 text-xs">
                <div className="animate-pulse">⏳</div>
                <span>This may take a few moments</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="text-red-500 text-2xl">❌</div>
            <div>
              <h3 className="text-red-800 font-semibold text-lg mb-2">Upload Failed</h3>
              <p className="text-red-700 text-sm mb-4">{error}</p>
              <button
                onClick={() => {
                  setError(null);
                  fileInputRef.current?.click();
                }}
                className="bg-red-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors duration-300"
              >
                🔄 Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              📋 Assessment Results
            </h3>
            
            <div className="flex justify-center items-center gap-6 mb-6">
              <div className={`px-6 py-3 rounded-full text-white font-bold text-lg ${
                result.assessment === "COMPLIANT" 
                  ? "bg-gradient-to-r from-green-600 to-green-500" 
                  : "bg-gradient-to-r from-red-600 to-red-500"
              }`}>
                {result.assessment}
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">
                  {result.score ?? 0}/10
                </div>
                <div className="text-gray-600 text-sm">Overall Score</div>
              </div>
            </div>
          </div>

          {/* Detailed Scores */}
          {result.scores && (
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                📊 Category Breakdown
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { key: "uniform", label: "Uniform", max: 3, icon: "👔" },
                  { key: "hairstyle", label: "Hairstyle", max: 2, icon: "💇" },
                  { key: "makeup", label: "Makeup", max: 2, icon: "💄" },
                  { key: "nails", label: "Nails", max: 1, icon: "💅" },
                  { key: "accessories", label: "Accessories", max: 2, icon: "⌚" }
                ].map((item) => {
                  const score = result.scores![item.key as keyof typeof result.scores];
                  const percentage = Math.round((score / item.max) * 100);
                  
                  return (
                    <div key={item.key} className="bg-gray-50 rounded-xl p-4 text-center border border-gray-200 hover:shadow-lg transition-all duration-300">
                      <div className="text-2xl mb-2">{item.icon}</div>
                      <div className="text-2xl font-bold text-gray-900 mb-1">
                        {score}/{item.max}
                      </div>
                      <div className="text-gray-600 text-sm mb-2">{item.label}</div>
                      <div className={`text-xs font-medium ${
                        percentage >= 80 ? 'text-green-600' : 
                        percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {percentage}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Issues */}
          {result.issues && result.issues.length > 0 && (
            <div className="bg-red-50 rounded-xl p-6 border border-red-200 mb-6">
              <h4 className="text-red-800 font-semibold text-lg mb-4 flex items-center gap-2">
                ⚠️ Issues Identified
              </h4>
              <ul className="space-y-2">
                {result.issues.map((issue, i) => (
                  <li key={i} className="flex items-start gap-3 text-red-700">
                    <span className="bg-red-200 text-red-800 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm">{issue}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <div className="bg-green-50 rounded-xl p-6 border border-green-200 mb-6">
              <h4 className="text-green-800 font-semibold text-lg mb-4 flex items-center gap-2">
                💡 Recommendations
              </h4>
              <ul className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-3 text-green-700">
                    <span className="bg-green-200 text-green-800 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-sm">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <button
              onClick={() => {
                setResult(null);
                setError(null);
              }}
              className="bg-blue-900 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors duration-300 flex items-center gap-2"
            >
              🎬 Upload Another Video
            </button>
            <button
              onClick={() => window.print()}
              className="bg-gray-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors duration-300 flex items-center gap-2"
            >
              🖨️ Print Results
            </button>
          </div>
        </div>
      )}
    </div>
    
  );
};

export default UploadVideo;
