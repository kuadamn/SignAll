'use client';

import { useEffect, useRef, useState } from 'react';
import {
  FilesetResolver,
  HandLandmarker,
  DrawingUtils,
  type HandLandmarkerResult,
} from '@mediapipe/tasks-vision';

export default function HandDetector() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<'idle'|'loading'|'ready'|'error'>('idle');
  
  // Camera control state
  const [cameraActive, setCameraActive] = useState<boolean>(false);

  useEffect(() => {
    const start = async () => {
      if (!cameraActive) {
        // Stop camera when not active
        if (streamRef.current) {
          const tracks = streamRef.current.getTracks();
          tracks.forEach((t: MediaStreamTrack) => t.stop());
          streamRef.current = null;
        }
        if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        setStatus('idle');
        return;
      }

      try {
        setStatus('loading');

        // 1) Camera
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false,
        });
        streamRef.current = stream;
        const video = videoRef.current!;
        video.srcObject = stream;
        await video.play();

        // 2) Load WASM + model
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: '/models/hand_landmarker.task' },
          numHands: 2,
          runningMode: 'VIDEO',
        });
        handLandmarkerRef.current = handLandmarker;

        // 3) Canvas sizing
        const canvas = canvasRef.current!;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        setStatus('ready');
        loop();
      } catch (e) {
        console.error(e);
        setStatus('error');
      }
    };

    const loop = () => {
      const video = videoRef.current!;
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      const handLandmarker = handLandmarkerRef.current!;
      const drawingUtils = new DrawingUtils(ctx);

      // Clear & draw faint video for context (optional)
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 0.2;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // 4) Inference
      const nowMs = performance.now();
      const result: HandLandmarkerResult = handLandmarker.detectForVideo(video, nowMs);

      // 5) Draw landmarks
      if (result.landmarks) {
        for (const landmarks of result.landmarks) {
          drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS);
          drawingUtils.drawLandmarks(landmarks, { radius: 3 });
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    start();

    // Cleanup
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const tracks = streamRef.current?.getTracks() ?? [];
      tracks.forEach((t: MediaStreamTrack) => t.stop());
      handLandmarkerRef.current?.close();
    };
  }, [cameraActive]);

  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      {/* Camera Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 text-sm rounded-md bg-green-600 hover:bg-green-500 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            onClick={() => setCameraActive(true)}
            disabled={cameraActive}
          >
            Start Camera
          </button>
          <button
            className="px-3 py-1 text-sm rounded-md bg-red-600 hover:bg-red-500 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
            onClick={() => setCameraActive(false)}
            disabled={!cameraActive}
          >
            Stop Camera
          </button>
        </div>
        <div className="text-sm text-gray-400">
          {cameraActive ? 'Camera Active' : 'Camera Inactive'}
        </div>
      </div>

      <div className="relative aspect-video bg-black/80 rounded-lg overflow-hidden">
        <video ref={videoRef} className="hidden" playsInline muted />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
      <p className="mt-3 text-sm text-gray-600">
        {status === 'ready' && 'Camera on. Detecting hands…'}
        {status === 'loading' && 'Initializing camera & model…'}
        {status === 'error' && 'Failed to start. Check camera permission and model path.'}
        {status === 'idle' && 'Camera paused'}
      </p>
    </div>
  );
}

