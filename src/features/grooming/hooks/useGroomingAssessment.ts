import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  GroomingAssessmentResult, 
  AssessmentStatus, 
  LivenessActions, 
  CameraBaselines 
} from '../types';
import { getApiUrl } from '../utils/groomingHelpers';

interface UseGroomingAssessmentProps {
  crewName: string;
  igaCode: string;
  onComplete?: (result: GroomingAssessmentResult) => void;
  onError?: (error: string) => void;
}

export const useGroomingAssessment = ({
  crewName,
  igaCode,
  onComplete,
  onError
}: UseGroomingAssessmentProps) => {
  const [status, setStatus] = useState<AssessmentStatus>("loading");
  const [groomingResult, setGroomingResult] = useState<GroomingAssessmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"photo" | "video" | null>(null);
  const [recTimer, setRecTimer] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Refs for camera and detection
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<any>(null);
  const detectionLoopRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Liveliness tracking
  const actionsDoneRef = useRef<LivenessActions>({ blink: false, left: false, right: false });
  const baselinesRef = useRef<CameraBaselines>({ ear: null, noseX: null });

  const resetAssessment = useCallback(() => {
    setStatus("loading");
    setGroomingResult(null);
    setError(null);
    setMode(null);
    setRecTimer(0);
    setIsProcessing(false);
    actionsDoneRef.current = { blink: false, left: false, right: false };
    baselinesRef.current = { ear: null, noseX: null };
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const cancelDetectionLoop = useCallback(() => {
    if (detectionLoopRef.current) {
      cancelAnimationFrame(detectionLoopRef.current);
      detectionLoopRef.current = null;
    }
  }, []);

  const handleError = useCallback((errorMessage: string) => {
    setError(errorMessage);
    setStatus("error");
    if (onError) {
      onError(errorMessage);
    }
  }, [onError]);

  const processGroomingPhoto = useCallback(async (imageBase64: string) => {
    setIsProcessing(true);
    try {
      const response = await fetch(getApiUrl("/check-grooming"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          imageBase64, 
          crewName, 
          igaCode 
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const result = data?.result;

      if (!result) {
        throw new Error("Invalid response from server");
      }

      setGroomingResult(result);
      setStatus("done");
      
      if (onComplete) {
        onComplete(result);
      }
    } catch (err) {
      console.error("Photo processing error:", err);
      handleError("Failed to process photo assessment");
    } finally {
      setIsProcessing(false);
    }
  }, [crewName, igaCode, onComplete, handleError]);

  const processGroomingVideo = useCallback(async (videoBlob: Blob) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      const file = new File([videoBlob], "grooming.webm", { type: "video/webm" });
      formData.append("video", file);
      formData.append("name", crewName);
      formData.append("iga_code", igaCode);

      const response = await fetch(getApiUrl("/check-grooming-video"), {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      if (!data || data.status !== "ok") {
        throw new Error(data?.error || "Video processing failed");
      }

      const result = data.result;
      setGroomingResult(result);
      setStatus("done");
      
      if (onComplete) {
        onComplete(result);
      }
    } catch (err) {
      console.error("Video processing error:", err);
      handleError("Failed to process video assessment");
    } finally {
      setIsProcessing(false);
    }
  }, [crewName, igaCode, onComplete, handleError]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current) {
      handleError("Camera not available");
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        throw new Error("Failed to create canvas context");
      }

      ctx.drawImage(videoRef.current, 0, 0);
      const imageB64 = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
      
      setMode("photo");
      setStatus("uploading");
      stopCamera();
      processGroomingPhoto(imageB64);
    } catch (err) {
      console.error("Photo capture error:", err);
      handleError("Failed to capture photo");
    }
  }, [processGroomingPhoto, stopCamera, handleError]);

  const startRecording = useCallback(() => {
    if (!streamRef.current) {
      handleError("Camera stream not available");
      return;
    }

    try {
      recordedChunksRef.current = [];
      setMode("video");
      setRecTimer(0);

      const options = { mimeType: "video/webm;codecs=vp8" };
      const mediaRecorder = new MediaRecorder(streamRef.current, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
        setStatus("uploading");
        stopCamera();
        processGroomingVideo(blob);
      };

      mediaRecorder.start(100);

      if (recIntervalRef.current) {
        clearInterval(recIntervalRef.current);
      }

      recIntervalRef.current = setInterval(() => {
        setRecTimer((prev) => prev + 1);
      }, 1000);

      // Auto-stop after 10 seconds
      setTimeout(() => {
        if (mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      }, 10000);
    } catch (err) {
      console.error("Recording start error:", err);
      handleError("Failed to start recording");
    }
  }, [processGroomingVideo, stopCamera, handleError]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (recIntervalRef.current) {
      clearInterval(recIntervalRef.current);
      recIntervalRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelDetectionLoop();
      stopCamera();
      if (recIntervalRef.current) {
        clearInterval(recIntervalRef.current);
      }
    };
  }, [cancelDetectionLoop, stopCamera]);

  return {
    // State
    status,
    groomingResult,
    error,
    mode,
    recTimer,
    isProcessing,
    
    // Refs
    videoRef,
    streamRef,
    landmarkerRef,
    actionsDoneRef,
    baselinesRef,
    detectionLoopRef,
    
    // Actions
    resetAssessment,
    capturePhoto,
    startRecording,
    stopRecording,
    stopCamera,
    cancelDetectionLoop,
    
    // Setters
    setStatus,
    setError,
    setMode
  };
};
