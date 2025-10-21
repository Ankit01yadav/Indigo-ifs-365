import React, { useState, useEffect, useCallback } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { UnifiedCheckProps } from '../types';
import { useGroomingAssessment } from '../hooks/useGroomingAssessment';
import { apiConfig } from '../utils/groomingHelpers';
import Layout from '../../../components/Layout';

interface UnifiedCheckPropsExtended extends UnifiedCheckProps {
  onUploadVideo?: () => void;
}

const UnifiedCheck: React.FC<UnifiedCheckPropsExtended> = ({
  crewName,
  igaCode,
  onComplete,
  onCancel,
  onUploadVideo
}) => {
  const {
    status,
    groomingResult,
    error,
    mode,
    recTimer,
    isProcessing,
    videoRef,
    streamRef,
    landmarkerRef,
    actionsDoneRef,
    baselinesRef,
    detectionLoopRef,
    resetAssessment,
    capturePhoto,
    startRecording,
    stopRecording,
    stopCamera,
    cancelDetectionLoop,
    setStatus,
    setError
  } = useGroomingAssessment({
    crewName,
    igaCode,
    onComplete,
    onError: (err) => console.error('Assessment error:', err)
  });

  const [feedback, setFeedback] = useState("Please wait, loading AI model...");
  const [declarationAccepted, setDeclarationAccepted] = useState(false);

  // Load the face detection model
  const loadModel = useCallback(async () => {
    try {
      const fileset = await FilesetResolver.forVisionTasks(apiConfig.visionWasmBase);
      const landmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        },
        runningMode: "VIDEO",
        numFaces: 1,
      });

      landmarkerRef.current = landmarker;
      setStatus("ready");
      setFeedback("Ready to start the assessment.");
    } catch (err) {
      console.error("Model loading error:", err);
      setError("Could not load AI model. Please refresh and try again.");
    }
  }, [landmarkerRef, setStatus, setError]);

  useEffect(() => {
    loadModel();
    return () => {
      cancelDetectionLoop();
      stopCamera();
    };
  }, [loadModel, cancelDetectionLoop, stopCamera]);

  // Start camera and liveliness detection
  const startCheck = useCallback(async () => {
    if (status !== "ready" || !landmarkerRef.current || !declarationAccepted) return;

    // Reset tracking states
    actionsDoneRef.current = { blink: false, left: false, right: false };
    baselinesRef.current = { ear: null, noseX: null };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 }
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          runLiveDetectionLoop();
          setStatus("detecting");
          setFeedback("Look at the camera and follow the instructions");
        };
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Camera access denied. Please allow camera permission and try again.");
    }
  }, [status, landmarkerRef, actionsDoneRef, baselinesRef, streamRef, videoRef, setStatus, declarationAccepted]);

  // Face detection and liveliness check loop
  const runLiveDetectionLoop = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.paused || !landmarkerRef.current || status !== "detecting") {
      if (status === "detecting") {
        detectionLoopRef.current = requestAnimationFrame(runLiveDetectionLoop);
      }
      return;
    }

    try {
      const results = landmarkerRef.current.detectForVideo(video, performance.now());

      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        const landmarks = results.faceLandmarks[0];

        if (landmarks && landmarks.length >= 470) {
          const LEYE = [33, 160, 158, 133, 153, 144];
          const REYE = [362, 385, 387, 263, 373, 380];
          const NOSE = 1;

          const distance = (p1: any, p2: any) =>
            Math.hypot(p1.x - p2.x, p1.y - p2.y, (p1.z ?? 0) - (p2.z ?? 0));

          const getEAR = (eyeIndices: number[]) => {
            const [p1, p2, p3, p4, p5, p6] = eyeIndices.map(i => landmarks[i]);
            return (distance(p2, p6) + distance(p3, p5)) / (2 * distance(p1, p4));
          };

          const leftEAR = getEAR(LEYE);
          const rightEAR = getEAR(REYE);
          const ear = (leftEAR + rightEAR) / 2;
          const noseX = landmarks[NOSE].x;

          if (baselinesRef.current.ear === null) {
            baselinesRef.current.ear = ear;
          }
          if (baselinesRef.current.noseX === null) {
            baselinesRef.current.noseX = noseX;
          }

          if (ear < (baselinesRef.current.ear ?? 0) * 0.75) {
            actionsDoneRef.current.blink = true;
          }

          const deviation = noseX - (baselinesRef.current.noseX ?? 0);
          if (deviation < -0.03) actionsDoneRef.current.left = true;
          if (deviation > 0.03) actionsDoneRef.current.right = true;

          const { blink, left, right } = actionsDoneRef.current;
          const actions = [
            blink ? "Blink Complete" : "Please blink",
            left ? "Turn left Complete" : "Turn head left",
            right ? "Turn right Complete" : "Turn head right"
          ];
          setFeedback(actions.join(" • "));

          if (blink && left && right) {
            onLivelinessSuccess();
            return;
          }
        }
      } else {
        setFeedback("No face detected - please position yourself in the camera");
      }
    } catch (err) {
      console.error("Detection loop error:", err);
    }

    detectionLoopRef.current = requestAnimationFrame(runLiveDetectionLoop);
  }, [videoRef, landmarkerRef, status, detectionLoopRef, actionsDoneRef, baselinesRef]);

  const onLivelinessSuccess = useCallback(() => {
    cancelDetectionLoop();
    setStatus("choose");
    setFeedback("Liveliness verified! Choose how to proceed with grooming assessment.");
  }, [cancelDetectionLoop, setStatus]);

  const handleCancel = useCallback(() => {
    cancelDetectionLoop();
    stopCamera();
    if (onCancel) {
      onCancel();
    }
  }, [cancelDetectionLoop, stopCamera, onCancel]);

  return (
    
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            AI Grooming Assessment
          </h2>
          <p className="text-gray-600 text-sm">
            Automated liveliness detection and grooming evaluation
          </p>
        </div>

        {/* Crew Information Card */}
        <div className="bg-gradient-to-r from-[#000099] to-blue-700 rounded-2xl p-6 mb-8 border border-blue-200">
          <div className="flex justify-center items-center gap-6">
            <div className="text-center">
              <div className="text-white font-bold text-lg">{crewName}</div>
              <div className="text-blue-100 text-sm">Crew Member</div>
            </div>
            <div className="w-px h-12 bg-blue-300"></div>
            <div className="text-center">
              <div className="text-white font-bold text-lg">{igaCode}</div>
              <div className="text-blue-100 text-sm">IGA Code</div>
            </div>
          </div>
        </div>

        {/* Declaration Checkbox */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 mt-1">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={declarationAccepted}
                  onChange={(e) => setDeclarationAccepted(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="relative w-5 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded border-2 border-gray-300 peer-checked:bg-[#000099] peer-checked:border-[#000099] transition-all duration-300">
                  <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${declarationAccepted ? 'opacity-100' : 'opacity-0'}`}>
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
              </label>
            </div>
            <div className="flex-1">
              <p className="text-gray-800 text-sm leading-relaxed">
                I hereby declare that all the information provided is correct and accurate. I understand that this assessment will be used for grooming compliance evaluation and I consent to the use of camera for this purpose.
              </p>
            </div>
          </div>
        </div>

        {/* Camera Section */}
        {status !== "uploading" && !groomingResult && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden mb-8">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-auto bg-black max-h-96 object-cover"
              />

              {/* Overlay for liveliness indicators */}
              {status === "detecting" && (
                <div className="absolute top-4 left-4 right-4">
                  <div className="bg-black bg-opacity-50 backdrop-blur-sm rounded-xl p-4">
                    <div className="flex justify-center items-center gap-8 text-white">
                      <div className={`flex items-center gap-2 ${actionsDoneRef.current.blink ? 'text-green-400' : 'text-gray-300'}`}>
                        <div className="w-2 h-2 rounded-full bg-current"></div>
                        <span className="text-sm font-medium">Blink</span>
                      </div>
                      <div className={`flex items-center gap-2 ${actionsDoneRef.current.left ? 'text-green-400' : 'text-gray-300'}`}>
                        <div className="w-2 h-2 rounded-full bg-current"></div>
                        <span className="text-sm font-medium">Turn Left</span>
                      </div>
                      <div className={`flex items-center gap-2 ${actionsDoneRef.current.right ? 'text-green-400' : 'text-gray-300'}`}>
                        <div className="w-2 h-2 rounded-full bg-current"></div>
                        <span className="text-sm font-medium">Turn Right</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Feedback Bar */}
            <div className="bg-gray-50 p-4 border-t">
              <div className="text-center">
                <p className="text-gray-700 text-sm font-medium">{feedback}</p>
              </div>
            </div>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex justify-center gap-4 mb-8">
          {status === "ready" && (
            <div className="flex flex-col items-center gap-4">
              <button
                onClick={startCheck}
                disabled={!crewName || !igaCode || !declarationAccepted}
                className={`px-8 py-4 rounded-xl text-sm font-semibold transition-all duration-300 transform hover:scale-105 ${declarationAccepted
                    ? "bg-gradient-to-r from-[#000099] to-blue-700 text-white hover:shadow-lg"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
              >
                Start Assessment
              </button>

              {/* Upload Video Option - Only shown when declaration is accepted */}
              {declarationAccepted && onUploadVideo && (
                <button
                  onClick={onUploadVideo}
                  className="bg-gradient-to-r from-blue-700 to-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Upload Video Instead
                </button>
              )}
            </div>
          )}

          {status === "detecting" && (
            <button
              onClick={handleCancel}
              className="bg-gradient-to-r from-red-600 to-red-500 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              Cancel
            </button>
          )}

          {status === "choose" && (
            <div className="flex flex-col items-center gap-6">
              <p className="text-gray-700 text-center font-medium">
                Choose your preferred assessment method:
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={capturePhoto}
                  className="bg-gradient-to-r from-green-600 to-green-500 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Capture Photo
                </button>
                <button
                  onClick={startRecording}
                  className="bg-gradient-to-r from-[#000099] to-blue-700 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Record Video (10s)
                </button>
                {mode === "video" && (
                  <button
                    onClick={stopRecording}
                    className="bg-gradient-to-r from-amber-600 to-amber-500 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                  >
                    Stop Recording ({recTimer}s)
                  </button>
                )}
              </div>
              {/* Alternative Upload Video Option */}
              {onUploadVideo && (
                <button
                  onClick={onUploadVideo}
                  className="bg-gradient-to-r from-gray-600 to-gray-500 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  Upload Pre-recorded Video
                </button>
              )}
            </div>
          )}
        </div>

        {/* Processing Indicator */}
        {status === "uploading" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-12 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-[#000099]"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-8 h-8 bg-[#000099] rounded-full animate-pulse"></div>
                </div>
              </div>
              <div>
                <p className="text-gray-900 font-semibold text-lg mb-2">
                  Analyzing Your Assessment
                </p>
                <p className="text-gray-600 text-sm">
                  Our AI is evaluating your grooming standards...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Display */}
        {status === "done" && groomingResult && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Assessment Complete
              </h3>

              <div className="flex justify-center items-center gap-6 mb-6">
                <div className={`px-6 py-3 rounded-full text-white font-bold text-lg ${groomingResult.assessment === "COMPLIANT"
                    ? "bg-gradient-to-r from-green-600 to-green-500"
                    : "bg-gradient-to-r from-red-600 to-red-500"
                  }`}>
                  {groomingResult.assessment}
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-[#000099]">
                    {groomingResult.score ?? 0}/10
                  </div>
                  <div className="text-gray-600 text-sm">Overall Score</div>
                </div>
              </div>
            </div>

            {/* Detailed Scores */}
            {groomingResult.scores && (
              <div className="mb-8">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                  Category Breakdown
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { key: "uniform", label: "Uniform", max: 3 },
                    { key: "hairstyle", label: "Hairstyle", max: 2 },
                    { key: "makeup", label: "Makeup", max: 2 },
                    { key: "nails", label: "Nails", max: 1 },
                    { key: "accessories", label: "Accessories", max: 2 }
                  ].map((item) => {
                    const score = groomingResult.scores![item.key as keyof typeof groomingResult.scores];
                    const percentage = Math.round((score / item.max) * 100);

                    return (
                      <div key={item.key} className="bg-blue-50 rounded-xl p-4 text-center border border-blue-200">
                        <div className="text-2xl font-bold text-[#000099] mb-1">
                          {score}/{item.max}
                        </div>
                        <div className="text-gray-600 text-sm mb-2">{item.label}</div>
                        <div className={`text-xs font-medium ${percentage >= 80 ? 'text-green-600' :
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
            {groomingResult.issues && groomingResult.issues.length > 0 && (
              <div className="bg-red-50 rounded-xl p-6 border border-red-200 mb-6">
                <h4 className="text-red-800 font-semibold text-lg mb-4">
                  Issues Identified
                </h4>
                <ul className="space-y-2">
                  {groomingResult.issues.map((issue, i) => (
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
            {groomingResult.recommendations && groomingResult.recommendations.length > 0 && (
              <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                <h4 className="text-green-800 font-semibold text-lg mb-4">
                  Recommendations
                </h4>
                <ul className="space-y-2">
                  {groomingResult.recommendations.map((rec, i) => (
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
            <div className="flex justify-center gap-4 mt-8">
              <button
                onClick={() => window.location.reload()}
                className="bg-[#000099] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors duration-300"
              >
                New Assessment
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors duration-300"
              >
                Back to Reports
              </button>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <h3 className="text-red-800 font-semibold text-lg mb-2">Assessment Error</h3>
            <p className="text-red-700 text-sm mb-4">{error}</p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => window.location.reload()}
                className="bg-red-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors duration-300"
              >
                Try Again
              </button>
              <button
                onClick={handleCancel}
                className="bg-gray-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors duration-300"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    
  );
};

export default UnifiedCheck;
