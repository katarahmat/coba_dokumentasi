/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle, VideoOff, Play } from 'lucide-react';

interface WebcamCaptureProps {
  onCapture: (base64Image: string) => void;
  savedImage?: string;
}

export default function WebcamCapture({
  onCapture,
  savedImage
}: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [captured, setCaptured] = useState<string | null>(savedImage || null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Start the video stream
  const startCamera = async () => {
    try {
      setIsActive(true);
      setErrorMsg('');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 480, height: 360, facingMode: 'user' }, 
        audio: false 
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err: any) {
      console.error('Kamera gagal diakses:', err);
      setHasPermission(false);
      setIsActive(false);
      setErrorMsg('Kamera tidak terdeteksi atau izin ditolak. Pastikan memberikan izin akses kamera.');
    }
  };

  // Stop the video stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsActive(false);
  };

  // Capture Photo
  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = video.videoWidth || 480;
        canvas.height = video.videoHeight || 360;
        
        // Mirror the preview for intuitive selfie
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64 jpeg
        const base64Data = canvas.toDataURL('image/jpeg', 0.85);
        setCaptured(base64Data);
        onCapture(base64Data);
        stopCamera();
      }
    }
  };

  // Reset Photo
  const resetPhoto = () => {
    setCaptured(null);
    onCapture('');
    startCamera();
  };

  useEffect(() => {
    // If not already captured, attempt to start camera
    if (!captured) {
      startCamera();
    }
    return () => stopCamera();
  }, [captured]);

  return (
    <div className="w-full flex flex-col items-center p-4 bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl">
      
      {/* Target Canvas Hidden */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Frame Container */}
      <div className="relative w-full max-w-sm aspect-4/3 bg-black rounded-lg overflow-hidden flex items-center justify-center border-2 border-gray-300 dark:border-gray-800 shadow-inner">
        {captured ? (
          /* Preview Mode */
          <div className="relative w-full h-full">
            <img 
              src={captured} 
              alt="Foto Selfie Tamu" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full flex items-center justify-center" id="selfie-check-badge">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        ) : isActive ? (
          /* Live Camera Stream */
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover scale-x-[-1]" // mirrors the streaming preview
          />
        ) : (
          /* Camera Closed / Perms Failed Indicator */
          <div className="p-6 text-center flex flex-col items-center text-gray-500">
            {errorMsg ? (
              <>
                <VideoOff className="w-12 h-12 text-red-500 mb-3" />
                <p className="text-xs text-red-500 dark:text-red-400 font-medium">{errorMsg}</p>
              </>
            ) : (
              <>
                <Camera className="w-12 h-12 mb-2 text-gray-400" />
                <p className="text-xs mb-3">Kamera dinonaktifkan</p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="py-1.5 px-3 rounded-lg text-xs font-semibold bg-blue-900 text-white flex items-center space-x-1 hover:bg-blue-950"
                  id="activate-camera-btn"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Aktifkan Kamera</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="mt-4 flex space-x-3">
        {captured ? (
          <button
            type="button"
            onClick={resetPhoto}
            className="flex items-center space-x-1.5 py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-750 text-gray-700 dark:text-gray-300 font-semibold text-sm transition-colors shadow-sm"
            id="selfie-retake-btn"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Ambil Ulang Foto</span>
          </button>
        ) : isActive ? (
          <button
            type="button"
            onClick={capturePhoto}
            className="flex items-center space-x-1.5 py-2 px-5 rounded-lg bg-blue-900 hover:bg-blue-950 dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-semibold text-sm transition-all shadow-md active:scale-95"
            id="selfie-capture-btn"
          >
            <Camera className="w-4 h-4" />
            <span>Ambil Foto</span>
          </button>
        ) : null}
      </div>

    </div>
  );
}
