'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { bestMatch, compressConsecutive, similarityScore, type PhraseTemplate, type Token } from '@/lib/sequence';
import { extractPoseFeatures } from '@/lib/poseFeatures';
import { addSample, loadCustomGestures, matchCustomGesture, saveCustomGestures, meetsThreshold, type CustomGesture } from '@/lib/customGestures';
import { saveAttempt, listAttempts, clearAllAttempts } from '@/lib/db';
import AttemptList from '@/components/AttemptList';
import {
  FilesetResolver,
  GestureRecognizer,
  DrawingUtils,
  type GestureRecognizerResult,
} from '@mediapipe/tasks-vision';

function majorityLabel(buffer: string[], minCount = 2) {
  if (buffer.length === 0) return '';
  const freq = new Map<string, number>();
  for (const l of buffer) freq.set(l, (freq.get(l) ?? 0) + 1);
  let best = '', bestN = 0;
  for (const [k, v] of freq.entries()) if (v > bestN) { best = k; bestN = v; }
  return bestN >= minCount ? best : buffer[buffer.length - 1] || '';
}

export default function GestureDetector() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<'idle'|'loading'|'ready'|'error'>('idle');
  const [currentLabel, setCurrentLabel] = useState<string>('');
  const [fps, setFps] = useState<number>(0);
  const [history, setHistory] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordedTokens, setRecordedTokens] = useState<Token[]>([]);
  const [customName, setCustomName] = useState<string>('');
  const [templates, setTemplates] = useState<PhraseTemplate[]>([]);
  const [liveBest, setLiveBest] = useState<{ name: string; score: number } | null>(null);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [currentPhraseAttempts, setCurrentPhraseAttempts] = useState<Token[][]>([]);
  const [livePhraseScore, setLivePhraseScore] = useState<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);
  const captureIntervalRef = useRef<number | null>(null);

  // Custom gestures state
  const [customGestures, setCustomGestures] = useState<CustomGesture[]>([]);
  const [useCustomGestures, setUseCustomGestures] = useState<boolean>(true);
  const [newGestureName, setNewGestureName] = useState<string>('');
  const [newGestureHand, setNewGestureHand] = useState<'Left'|'Right'|'Either'>('Either');
  const lastLandmarksRef = useRef<Record<'Left'|'Right', { pts: { x: number; y: number; z?: number }[] } | null>>({ Left: null, Right: null });
  const [debugBest, setDebugBest] = useState<{ hand: 'Left'|'Right'; name: string; score: number } | null>(null);

  // Camera control state
  const [cameraActive, setCameraActive] = useState<boolean>(false); // Start with camera off
  const [isPageVisible, setIsPageVisible] = useState<boolean>(true);
  const lastActivityRef = useRef<number>(Date.now());
  const inactivityTimeoutRef = useRef<number | null>(null);
  const INACTIVITY_TIMEOUT = 30000; // 30 seconds

  // Motion detection state
  type HandKinematics = {
    wristX: number;
    wristY: number;
    palmFacing: 'up' | 'down' | 'side' | 'unknown';
  };
  const prevRightRef = useRef<HandKinematics | null>(null);
  const prevLeftRef = useRef<HandKinematics | null>(null);
  const lastMotionTokenRef = useRef<string>('');
  const motionCooldownRef = useRef<number>(0);

  // small smoothing buffer for stable labels
  const labelBuffer = useRef<string[]>([]);
  const maxBuffer = 8;

  const niceLabel = useMemo(() => currentLabel || '—', [currentLabel]);
  const accuracyPct = useMemo(() => liveBest ? Math.round(liveBest.score * 100) : 0, [liveBest]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('customPhraseTemplates');
      if (raw) setTemplates(JSON.parse(raw) as PhraseTemplate[]);
    } catch {}
    // load custom gestures
    try {
      const lib = loadCustomGestures();
      setCustomGestures(lib);
    } catch {}
    // preload counts
    (async () => {
      if (customName.trim()) {
        const list = await listAttempts(customName.trim());
        setAttemptCount(list.length);
      }
    })();
  }, []);

  // Page visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      setIsPageVisible(isVisible);
      if (!isVisible && cameraActive) {
        // Page is hidden, pause camera
        setCameraActive(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [cameraActive]);

  // Inactivity timer
  useEffect(() => {
    const resetInactivityTimer = () => {
      lastActivityRef.current = Date.now();
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      inactivityTimeoutRef.current = window.setTimeout(() => {
        if (cameraActive && isPageVisible) {
          setCameraActive(false);
        }
      }, INACTIVITY_TIMEOUT);
    };

    resetInactivityTimer();
    return () => {
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
    };
  }, [cameraActive, isPageVisible]);

  // Reset inactivity timer when gestures are detected
  useEffect(() => {
    if (currentLabel && cameraActive) {
      lastActivityRef.current = Date.now();
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      inactivityTimeoutRef.current = window.setTimeout(() => {
        if (cameraActive && isPageVisible) {
          setCameraActive(false);
        }
      }, INACTIVITY_TIMEOUT);
    }
  }, [currentLabel, cameraActive, isPageVisible]);

  // Cleanup camera on component unmount and page navigation
  useEffect(() => {
    const cleanupCamera = () => {
      if (streamRef.current) {
        const tracks = streamRef.current.getTracks();
        tracks.forEach((t: MediaStreamTrack) => t.stop());
        streamRef.current = null;
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
        inactivityTimeoutRef.current = null;
      }
    };

    // Stop camera when page is about to unload
    const handleBeforeUnload = () => {
      cleanupCamera();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      cleanupCamera();
    };
  }, []);

  // Update attempt count when the phrase name changes
  useEffect(() => {
    (async () => {
      if (customName.trim()) {
        const list = await listAttempts(customName.trim());
        setAttemptCount(list.length);
        // collect tokens for the current phrase from IndexedDB + localStorage templates
        const local = templates.find(t => t.name === customName.trim());
        const fromDb = list.map(a => a.tokens || []).filter(arr => arr.length > 0);
        const fromLocal = local ? local.attempts.filter(a => a.length > 0) : [];
        setCurrentPhraseAttempts([...fromDb, ...fromLocal]);
      } else {
        setAttemptCount(0);
        setCurrentPhraseAttempts([]);
      }
    })();
  }, [customName, templates]);

  // While recording, periodically sample the stable label to ensure tokens are captured
  useEffect(() => {
    if (isRecording) {
      if (captureIntervalRef.current) window.clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = window.setInterval(() => {
        const token = currentLabel;
        if (token && token !== recordedTokens[recordedTokens.length - 1]) {
          setRecordedTokens(prev => (prev[prev.length - 1] === token ? prev : [...prev, token]));
        }
      }, 300) as unknown as number;
      return () => {
        if (captureIntervalRef.current) window.clearInterval(captureIntervalRef.current);
        captureIntervalRef.current = null;
      };
    } else {
      if (captureIntervalRef.current) window.clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
  }, [isRecording, currentLabel, recordedTokens]);

  useEffect(() => {
    let lastTs = performance.now();
    let frames = 0;
    let aborted = false;

    const start = async () => {
      if (!cameraActive) return;
      try {
        setStatus('loading');

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 480 },
          audio: false,
        });
        streamRef.current = mediaStream;
        const video = videoRef.current;
        if (!video || aborted) return;
        video.srcObject = mediaStream;
        await video.play();

        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );

        if (aborted) return;
        const recognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            // Remote model so it works without bundling local assets
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/latest/gesture_recognizer.task',
          },
          numHands: 2,
          runningMode: 'VIDEO',
        });
        recognizerRef.current = recognizer;

        const canvas = canvasRef.current;
        if (!canvas || !video) return;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Set up MediaRecorder on the canvas stream so we capture exactly what we draw
        try {
          const streamOut = canvas.captureStream(30);
          const mr = new MediaRecorder(streamOut, { mimeType: 'video/webm;codecs=vp9' });
          mr.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) recordedChunksRef.current.push(ev.data);
          };
          mediaRecorderRef.current = mr;
        } catch {}

        setStatus('ready');
        loop();
      } catch (e) {
        console.error(e);
        setStatus('error');
      }
    };

    const loop = () => {
      if (aborted) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const recognizer = recognizerRef.current;
      if (!video || !canvas || !recognizer) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const drawingUtils = new DrawingUtils(ctx);

      // background
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 0.2;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // inference
      const now = performance.now();
      let result: GestureRecognizerResult | undefined;
      try {
        result = recognizer.recognizeForVideo(video, now);
      } catch {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      // draw landmarks
      if (result && result.landmarks) {
        for (const lm of result.landmarks) {
          drawingUtils.drawConnectors(lm, GestureRecognizer.HAND_CONNECTIONS);
          drawingUtils.drawLandmarks(lm, { radius: 3 });
        }
      }

      // reset per-frame custom best debug readout
      if (useCustomGestures && debugBest) {
        setDebugBest(null);
      }

      // Extract minimal kinematics for each hand
      const handKinematics: Record<'Left'|'Right', HandKinematics | null> = { Left: null, Right: null };
      if (result?.landmarks && result.handednesses) {
        for (let i = 0; i < result.landmarks.length; i++) {
          const lm = result.landmarks[i];
          const handed = (result.handednesses?.[i]?.[0]?.categoryName || 'Unknown') as 'Left'|'Right'|'Unknown';
          if (handed === 'Unknown') continue;
          // keep last landmarks per hand for custom sample capture and matching
          if (handed === 'Left' || handed === 'Right') {
            lastLandmarksRef.current = {
              ...lastLandmarksRef.current,
              [handed]: { pts: lm.map(p => ({ x: p.x, y: p.y, z: p.z })) },
            } as any;
          }
          // Indices from MediaPipe Hands: 0 wrist, 5 index_mcp, 17 pinky_mcp
          const wrist = lm[0];
          const indexMcp = lm[5];
          const pinkyMcp = lm[17];
          const v1 = { x: indexMcp.x - wrist.x, y: indexMcp.y - wrist.y, z: (indexMcp.z || 0) - (wrist.z || 0) };
          const v2 = { x: pinkyMcp.x - wrist.x, y: pinkyMcp.y - wrist.y, z: (pinkyMcp.z || 0) - (wrist.z || 0) };
          // Palm normal via cross product v1 x v2 (image coords; z points out of screen negative typically)
          const nx = v1.y * v2.z - v1.z * v2.y;
          const ny = v1.z * v2.x - v1.x * v2.z;
          const nz = v1.x * v2.y - v1.y * v2.x;
          let palmFacing: HandKinematics['palmFacing'] = 'unknown';
          // Heuristic: if |nz| small -> side; nz < 0 -> facing camera (up), nz > 0 -> away (down) given webcam coordinates
          if (Math.abs(nz) < 0.02) palmFacing = 'side';
          else palmFacing = nz < 0 ? 'up' : 'down';
          handKinematics[handed] = { wristX: wrist.x, wristY: wrist.y, palmFacing };
        }
      }

      // Motion token detection with simple debouncing
      const detectMotionToken = (): string => {
        const right = handKinematics.Right;
        const left = handKinematics.Left;
        let token = '';
        // Hands together (Selamat): distance between wrists becomes small and palms rotate to down
        if (right && left) {
          const dx = right.wristX - left.wristX;
          const dy = right.wristY - left.wristY;
          const dist = Math.hypot(dx, dy);
          const together = dist < 0.08; // tuned threshold for normalized coords
          const palmsDown = (right.palmFacing === 'down' && left.palmFacing === 'down');
          const prevR = prevRightRef.current;
          const prevL = prevLeftRef.current;
          if (together && palmsDown) {
            token = 'selamat_hands_together_palm_down';
          } else if (prevR && prevL && dist < 0.12) {
            // Detect the act of rotating to down from up/side
            const rotatedDown = ((prevR.palmFacing === 'up' || prevR.palmFacing === 'side') && right.palmFacing === 'down') ||
                                ((prevL.palmFacing === 'up' || prevL.palmFacing === 'side') && left.palmFacing === 'down');
            if (rotatedDown) token = 'selamat_rotate_down';
          }
        }
        // Malam sweep: a single hand moves horizontally right->left near upper half with low vertical change
        const sweepHand = handKinematics.Right || handKinematics.Left;
        const prevSweep = (sweepHand === handKinematics.Right ? prevRightRef.current : prevLeftRef.current);
        if (sweepHand && prevSweep) {
          const dx = sweepHand.wristX - prevSweep.wristX;
          const dy = sweepHand.wristY - prevSweep.wristY;
          const nearTop = sweepHand.wristY < 0.55; // upper half (image y increases downward)
          const horizontal = Math.abs(dx) > 0.03 && Math.abs(dy) < 0.02;
          if (dx < -0.03 && horizontal && nearTop) {
            token = token || 'malam_sweep_left';
          }
        }
        return token;
      };

      // Update motion cooldown and previous states
      if (motionCooldownRef.current > 0) motionCooldownRef.current -= 1;
      if (handKinematics.Right) prevRightRef.current = handKinematics.Right;
      if (handKinematics.Left) prevLeftRef.current = handKinematics.Left;

      const motionToken = detectMotionToken();
      if (motionToken && motionToken !== lastMotionTokenRef.current && motionCooldownRef.current <= 0) {
        lastMotionTokenRef.current = motionToken;
        motionCooldownRef.current = 5; // brief cooldown to avoid duplicates across frames
        // Push into history and recording as high-level token
        setHistory(h => (h[0] === motionToken ? h : [motionToken, ...h].slice(0, 10)));
        if (isRecording) setRecordedTokens(prev => (prev[prev.length - 1] === motionToken ? prev : [...prev, motionToken]));
      }

      // Build combined summary based on per-hand labels and handedness
      const pretty = (raw: string): string => {
        const map: Record<string, string> = {
          Thumb_Up: 'thumbs up',
          Thumb_Down: 'thumbs down',
          Victory: 'peace sign',
          Open_Palm: 'open palm',
          Closed_Fist: 'closed fist',
          Pointing_Up: 'pointing up',
          ILoveYou: 'I love you',
        };
        if (!raw) return '';
        return map[raw] ?? raw.replace(/_/g, ' ').toLowerCase();
      };

      type HandInfo = { hand: 'Left' | 'Right' | 'Unknown'; label: string };
      const hands: HandInfo[] = [];
      const maxHands = Math.max(
        result?.gestures?.length ?? 0,
        result?.handednesses?.length ?? 0
      );
      for (let i = 0; i < maxHands; i++) {
        const handed = (result?.handednesses?.[i]?.[0]?.categoryName || 'Unknown') as
          | 'Left'
          | 'Right'
          | 'Unknown';
        const gestureRaw = result?.gestures?.[i]?.[0]?.categoryName ?? '';
        let label = gestureRaw ? pretty(gestureRaw) : '';
        // Optional: override/augment with custom gesture match
        if (useCustomGestures && (handed === 'Left' || handed === 'Right')) {
          const lm = result?.landmarks?.[i];
          const features = lm ? extractPoseFeatures(lm) : null;
          const match = matchCustomGesture(features, handed, customGestures);
          if (match) {
            setDebugBest(prev => (!prev || match.score > prev.score ? { hand: handed, name: match.name, score: match.score } : prev));
            if (meetsThreshold(match, customGestures)) {
              label = label ? `${label} / ${match.name}` : match.name;
            }
          }
        }
        if (label) hands.push({ hand: handed, label });
      }

      // Prefer deterministic order: Right first, then Left
      hands.sort((a, b) => (a.hand === 'Right' ? -1 : 1));

      let summary = '';
      if (hands.length >= 2 && hands[0].label && hands[1].label && hands[0].label === hands[1].label) {
        summary = `Both hands ${hands[0].label}`;
      } else if (hands.length >= 1) {
        const parts = hands.map(h => `${h.hand} hand ${h.label}`);
        summary = parts.join(' • ');
      } else {
        // Fallback: if gestures exist but our parsing missed handedness, take the very best
        const best = result?.gestures?.[0]?.[0]?.categoryName ?? '';
        if (best) summary = pretty(best);
      }

      // Smooth combined summary
      if (summary) {
        labelBuffer.current.push(summary);
        if (labelBuffer.current.length > maxBuffer) labelBuffer.current.shift();
        const stable = majorityLabel(labelBuffer.current, 3);
        if (stable && stable !== currentLabel) {
          setCurrentLabel(stable);
          setHistory(h => (h[0] === stable ? h : [stable, ...h].slice(0, 10)));
        }
        if (isRecording) {
          // Also record stable summary tokens, but avoid duplicate with motion token if same frame
          setRecordedTokens(prev => (prev[prev.length - 1] === summary || prev[prev.length - 1] === motionToken ? prev : [...prev, summary]));
        }
        // Best overall match across all templates (optional)
        setLiveBest(templates.length > 0 ? bestMatch(labelBuffer.current, templates) : null);

        // Live score for the selected phrase against its attempts
        if (currentPhraseAttempts.length > 0 && customName.trim()) {
          let best = 0;
          for (const attempt of currentPhraseAttempts) {
            const s = similarityScore(labelBuffer.current, attempt);
            if (s > best) best = s;
          }
          setLivePhraseScore(best);
        } else {
          setLivePhraseScore(null);
        }
      }

      // FPS calc (simple)
      frames++;
      if (now - lastTs >= 1000) {
        setFps(frames);
        frames = 0;
        lastTs = now;
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    if (cameraActive) {
      start();
    } else {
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
    }

    return () => {
      aborted = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const tracks = streamRef.current?.getTracks() ?? [];
      tracks.forEach((t: MediaStreamTrack) => t.stop());
      const r = recognizerRef.current;
      if (r) {
        try { r.close(); } catch {}
      }
    };
  }, [cameraActive]);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      {/* Left: video/canvas */}
      <div className="relative aspect-video bg-black/80 rounded-xl overflow-hidden">
        <video ref={videoRef} className="hidden" playsInline muted />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
        {/* Overlay label on the video corner */}
        <div className="absolute top-3 left-3 rounded-md bg-black/60 text-white px-3 py-1 text-sm">
          FPS: {fps}
        </div>
        {liveBest && (
          <div className="absolute bottom-3 left-3 rounded-md bg-black/60 text-white px-3 py-1 text-sm">
            {liveBest.name}: {Math.round(liveBest.score * 100)}%
          </div>
        )}
      </div>

      {/* Right: status + big gesture label + history + custom gestures */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            {status === 'loading' && 'Initializing camera & model…'}
            {status === 'error' && 'Failed to start. Check camera permission and model path.'}
            {status === 'ready' && 'Detecting gestures…'}
            {status === 'idle' && 'Camera paused'}
          </div>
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
            {!cameraActive && (
              <span className="text-xs text-gray-500">
                Auto-paused after {Math.round(INACTIVITY_TIMEOUT / 1000)}s of inactivity
              </span>
            )}
          </div>
        </div>

        <div className="p-6 rounded-xl border">
          <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Current Gesture</div>
          <div className="text-4xl font-bold">{niceLabel}</div>
          {customName.trim() && (
            <div className="mt-2 text-sm text-gray-400">{customName.trim()} match: {livePhraseScore != null ? Math.round(livePhraseScore * 100) : 0}%</div>
          )}
          {useCustomGestures && debugBest && (
            <div className="mt-2 text-sm text-gray-500">Custom best: <span className="font-medium">{debugBest.name}</span> ({Math.round(debugBest.score * 100)}%) [{debugBest.hand}]</div>
          )}
        </div>

        <div className="p-6 rounded-xl border space-y-3">
          <div className="text-xs uppercase tracking-wide text-gray-500">Custom static gestures</div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useCustomGestures} onChange={(e) => setUseCustomGestures(e.target.checked)} />
              Enable custom gesture matching
            </label>
            <button
              className="ml-auto rounded-md border border-red-500/40 text-red-400 hover:bg-red-500/10 px-2 py-1 text-xs"
              title="Remove all saved custom gestures"
              onClick={() => {
                if (!confirm('Clear all custom gestures?')) return;
                setCustomGestures([]);
                try { localStorage.setItem('customGestureLibrary_v1', JSON.stringify([])); } catch {}
              }}
            >Clear custom</button>
            <button
              className="rounded-md border border-red-500/40 text-red-400 hover:bg-red-500/10 px-2 py-1 text-xs"
              title="Clear all saved data: custom gestures, phrase templates, and attempts"
              onClick={() => {
                if (!confirm('Clear ALL data (custom gestures, phrases, attempts)?')) return;
                // custom gestures
                setCustomGestures([]);
                try { localStorage.setItem('customGestureLibrary_v1', JSON.stringify([])); } catch {}
                // phrase templates
                setTemplates([]);
                try { localStorage.setItem('customPhraseTemplates', JSON.stringify([])); } catch {}
                // attempts (IndexedDB)
                clearAllAttempts().catch(() => {});
                // UI counters/state
                setAttemptCount(0);
                setRecordedTokens([]);
                recordedChunksRef.current = [];
              }}
            >Clear all</button>
          </div>
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-md bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
              placeholder="Custom gesture name"
              value={newGestureName}
              onChange={(e) => setNewGestureName(e.target.value)}
            />
            <select
              className="rounded-md px-2 py-2 text-sm"
              value={newGestureHand}
              onChange={(e) => setNewGestureHand(e.target.value as any)}
              title="Which hand this gesture applies to"
            >
              <option value="Either">Either</option>
              <option value="Right">Right</option>
              <option value="Left">Left</option>
            </select>
            <button
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
              onClick={() => {
                const name = newGestureName.trim();
                if (!name) return;
                const toAdd: Array<{hand: 'Left'|'Right'; features: ReturnType<typeof extractPoseFeatures>}> = [];
                const last = lastLandmarksRef.current;
                if (newGestureHand === 'Either' || newGestureHand === 'Left') {
                  const pts = last.Left?.pts;
                  if (pts) toAdd.push({ hand: 'Left', features: extractPoseFeatures(pts as any) });
                }
                if (newGestureHand === 'Either' || newGestureHand === 'Right') {
                  const pts = last.Right?.pts;
                  if (pts) toAdd.push({ hand: 'Right', features: extractPoseFeatures(pts as any) });
                }
                if (toAdd.length === 0) return;
                let next = customGestures;
                for (const item of toAdd) {
                  if (item.features) {
                    next = addSample(next, name, newGestureHand, item.features);
                  }
                }
                setCustomGestures(next);
                saveCustomGestures(next);
              }}
              disabled={!newGestureName.trim()}
            >Add sample</button>
          </div>
          {customGestures.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-gray-500">Custom library: {customGestures.length} gesture{customGestures.length === 1 ? '' : 's'}</div>
              <ul className="max-h-32 overflow-auto text-sm divide-y divide-white/10 rounded-md border border-white/10">
                {customGestures.map((g, idx) => (
                  <li key={idx} className="flex items-center justify-between px-2 py-1">
                    <span>{g.name} <span className="text-gray-500">({g.hand})</span></span>
                    <span className="text-gray-500">{g.samples.length} sample{g.samples.length === 1 ? '' : 's'}</span>
                  </li>
                ))}
              </ul>
              <div className="text-xs uppercase tracking-wide text-gray-500">Thresholds</div>
              <ul className="space-y-2">
                {customGestures.map((g, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="w-40 truncate" title={`${g.name} (${g.hand})`}>{g.name} <span className="text-gray-500">({g.hand})</span></span>
                    <input
                      type="range"
                      min={0.5}
                      max={0.99}
                      step={0.01}
                      value={g.threshold ?? 0.8}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        const next = customGestures.map((cg, i) => i === idx ? { ...cg, threshold: v } : cg);
                        setCustomGestures(next);
                        saveCustomGestures(next);
                      }}
                      className="flex-1"
                    />
                    <span className="tabular-nums w-12 text-right">{Math.round((g.threshold ?? 0.8) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-6 rounded-xl border space-y-3">
          <div className="text-xs uppercase tracking-wide text-gray-500">Custom phrase</div>
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-md bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none"
              placeholder="e.g. good night"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
            {!isRecording ? (
              <button
                className="rounded-md bg-blue-600 hover:bg-blue-500 px-3 py-2 text-sm font-medium"
                onClick={() => {
                  setRecordedTokens([]);
                  recordedChunksRef.current = [];
                  // Reset smoothing buffer so we capture from a clean start
                  labelBuffer.current = [];
                  setIsRecording(true);
                  try { mediaRecorderRef.current?.start(); } catch {}
                }}
                disabled={!customName.trim()}
              >Start</button>
            ) : (
              <button
                className="rounded-md bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-sm font-medium"
                onClick={() => {
                  setIsRecording(false);
                  try { mediaRecorderRef.current?.stop(); } catch {}
                }}
              >Stop</button>
            )}
          </div>
          <div className="text-xs text-gray-500">Recording captures the changing summary tokens until you stop. Captured tokens: {recordedTokens.length}</div>
          <div className="flex gap-2">
            <button
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
              onClick={() => {
                (async () => {
                  const name = customName.trim();
                  if (!name) return;
                  // Choose tokens: prefer the recordedTokens, else compress current buffer snapshot
                  const tokensToSave = recordedTokens.length > 0 ? recordedTokens : compressConsecutive(labelBuffer.current);
                  if (tokensToSave.length === 0) return;
                  // Persist template tokens to localStorage
                  setTemplates(prev => {
                    const next = [...prev];
                    const idx = next.findIndex(t => t.name === name);
                    if (idx >= 0) {
                      next[idx] = { ...next[idx], attempts: [...next[idx].attempts, tokensToSave] };
                    } else {
                      next.push({ name, attempts: [tokensToSave], createdAt: Date.now() });
                    }
                    try { localStorage.setItem('customPhraseTemplates', JSON.stringify(next)); } catch {}
                    return next;
                  });

                  // Persist video to IndexedDB
                  const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                  const arrayBuf = await blob.arrayBuffer();
                  try {
                    await saveAttempt({
                      name,
                      createdAt: Date.now(),
                      tokens: tokensToSave,
                      videoType: blob.type || 'video/webm',
                      videoBytes: arrayBuf,
                    });
                  } catch {}
                  const list = await listAttempts(name);
                  setAttemptCount(list.length);
                  setRecordedTokens([]);
                  recordedChunksRef.current = [];
                })();
              }}
              disabled={!customName.trim() || isRecording || (recordedTokens.length === 0 && compressConsecutive(labelBuffer.current).length === 0)}
              title={!customName.trim() ? 'Enter a phrase name' : isRecording ? 'Stop recording first' : (recordedTokens.length === 0 && compressConsecutive(labelBuffer.current).length === 0 ? 'No tokens captured yet' : '')}
            >Save attempt</button>
            <button
              className="rounded-md border border-white/10 px-3 py-2 text-sm"
              onClick={() => {
                setRecordedTokens([]);
                setIsRecording(false);
                recordedChunksRef.current = [];
              }}
            >Reset</button>
          </div>
          <div className="text-xs text-gray-500">Attempts saved for “{customName || '—'}”: {attemptCount}. Min 3 attempts recommended for better matching.</div>
          {customName.trim() && (
            <AttemptList name={customName.trim()} key={customName.trim()} />
          )}
          {liveBest && (
            <div className="text-sm">Best match: <span className="font-medium">{liveBest.name}</span> <span className="text-gray-500">({accuracyPct}%)</span></div>
          )}
        </div>

        <div className="p-6 rounded-xl border">
          <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Recent</div>
          <ul className="space-y-1">
            {history.length === 0 && <li className="text-gray-500">No gestures yet.</li>}
            {history.map((h, idx) => (
              <li key={idx} className="text-sm">{h}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
