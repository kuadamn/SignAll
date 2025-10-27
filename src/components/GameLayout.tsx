'use client';

import { useState, useEffect, useRef } from 'react';
import {
  FilesetResolver,
  GestureRecognizer,
  HandLandmarker,
  DrawingUtils,
  type GestureRecognizerResult,
} from '@mediapipe/tasks-vision';
import { getGesturesByLevel, findBestMatchingGesture, findBestMatchingGestureWithGestures, type GestureData } from '@/lib/gestureDatabase-client';
import { useLanguage } from '@/lib/languageContext';
import CongratulationsScreen from './CongratulationsScreen';
import { getGameTimeLimit, shouldAutoStartCamera } from '@/lib/settingsUtils';

type GameLayoutProps = {
  level: number;
  userId: string;
  onBack: () => void;
};

// Sample gesture data for each level
const gestureData = {
  1: [
    { letter: 'A', word: 'Able', description: 'Make a fist with thumb tucked' },
    { letter: 'B', word: 'Brave', description: 'Extend all fingers straight' },
    { letter: 'C', word: 'Cute', description: 'Curve fingers like a C' },
    { letter: 'E', word: 'Easy', description: 'Touch thumb to fingertips' },
    { letter: 'L', word: 'Love', description: 'Extend index finger and thumb' }
  ],
  2: [
    { letter: 'D', word: 'Dance', description: 'Point index finger up' },
    { letter: 'F', word: 'Fun', description: 'Touch thumb to index finger' },
    { letter: 'G', word: 'Good', description: 'Point index finger sideways' },
    { letter: 'H', word: 'Happy', description: 'Extend index and middle fingers' },
    { letter: 'I', word: 'Ice', description: 'Extend pinky finger' }
  ],
  3: [
    { letter: 'Q', word: 'Quick', description: 'Make Q shape with thumb and index' },
    { letter: 'R', word: 'Run', description: 'Cross index and middle fingers' },
    { letter: 'S', word: 'Sun', description: 'Make fist with thumb on top' },
    { letter: 'T', word: 'Tree', description: 'Make T shape with thumb between index and middle' },
    { letter: 'X', word: 'X-ray', description: 'Cross index and middle fingers' }
  ],
  4: [
    { letter: '0', word: 'Zero', description: 'Make circle with thumb and index' },
    { letter: '1', word: 'One', description: 'Extend index finger' },
    { letter: '2', word: 'Two', description: 'Extend index and middle fingers' },
    { letter: '3', word: 'Three', description: 'Extend index, middle, and ring fingers' },
    { letter: '4', word: 'Four', description: 'Extend all fingers except thumb' }
  ],
  5: [
    { letter: 'Hi', word: 'Hello', description: 'Wave hand' },
    { letter: 'Bye', word: 'Goodbye', description: 'Wave hand' },
    { letter: 'Yes', word: 'Yes', description: 'Nod fist up and down' },
    { letter: 'No', word: 'No', description: 'Shake fist side to side' },
    { letter: 'Help', word: 'Help', description: 'Raise hand' }
  ]
};

export default function GameLayout({ level, userId, onBack }: GameLayoutProps) {
  const { t } = useLanguage();
  const [currentGesture, setCurrentGesture] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => getGameTimeLimit(userId));
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWebcamReady, setIsWebcamReady] = useState(false);
  const [detectedGesture, setDetectedGesture] = useState<string>('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [availableGestures, setAvailableGestures] = useState<GestureData[]>([]);
  const [customGestures, setCustomGestures] = useState<GestureData[]>([]);
  
  // Camera control state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);

  // Game statistics tracking
  const [gameStats, setGameStats] = useState({
    startTime: 0,
    gestureTimes: [] as number[], // Time taken for each gesture
    gestureAccuracy: [] as { gesture: string; correct: boolean; time: number }[],
    totalCorrect: 0,
    totalAttempts: 0
  });
  const [showCongratulations, setShowCongratulations] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);
  const currentGestureStartTime = useRef<number>(0);

  // Load gestures from database for this level
  useEffect(() => {
    const loadGestures = async () => {
      console.log('=== LOADING GESTURES FOR LEVEL ===');
      console.log('Level:', level);
      
      try {
        const dbGestures = await getGesturesByLevel(level);
        console.log('Database gestures found:', dbGestures.length);
        console.log('Database gestures details:', dbGestures.map(g => ({
          id: g.id,
          letter: g.letter,
          landmarksLength: g.landmarks.length,
          hand: g.hand,
          isActive: g.isActive
        })));
        
        if (dbGestures.length > 0) {
          console.log('Using database gestures');
          setAvailableGestures(dbGestures);
          setCustomGestures(dbGestures);
        } else {
          console.log('No database gestures, using fallback');
          // Fallback to hardcoded gestures if no custom gestures exist
          const fallbackGestures = gestureData[level as keyof typeof gestureData] || gestureData[1];
          setAvailableGestures(fallbackGestures.map((gesture, index) => ({
            id: `fallback-${index}`,
            level,
            letter: gesture.letter,
            word: gesture.word,
            description: gesture.description,
            landmarks: [], // No landmarks for fallback gestures
            createdAt: new Date(),
            createdBy: 'system',
            isActive: true,
            hand: 'both' // Default to both hands for fallback gestures
          })));
          setCustomGestures([]);
        }
      } catch (error) {
        console.error('Failed to load gestures:', error);
        // Fallback to hardcoded gestures on error
        const fallbackGestures = gestureData[level as keyof typeof gestureData] || gestureData[1];
        setAvailableGestures(fallbackGestures.map((gesture, index) => ({
          id: `fallback-${index}`,
          level,
          letter: gesture.letter,
          word: gesture.word,
          description: gesture.description,
          landmarks: [],
          createdAt: new Date(),
          createdBy: 'system',
          isActive: true,
          hand: 'both'
        })));
        setCustomGestures([]);
      }
    };
    
    loadGestures();
  }, [level]);

  const gestures = availableGestures;
  const currentGestureData = gestures[currentGesture];


  // Initialize MediaPipe Gesture Recognizer
  useEffect(() => {
    const initializeGestureRecognizer = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        const gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO"
        });
        
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2, // Detect up to 2 hands
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        
        recognizerRef.current = gestureRecognizer;
        handLandmarkerRef.current = handLandmarker;
      } catch (error) {
        console.error('Failed to initialize gesture recognizer:', error);
      }
    };

    initializeGestureRecognizer();
  }, []);

  // Initialize webcam
  useEffect(() => {
    const initializeWebcam = async () => {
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
        setIsWebcamReady(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: 640, 
            height: 480,
            facingMode: 'user'
          } 
        });
        
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsWebcamReady(true);
          };
        }
      } catch (error) {
        console.error('Error accessing webcam:', error);
        setIsWebcamReady(false);
      }
    };

    initializeWebcam();
  }, [cameraActive]);

  // Cleanup camera on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        const tracks = streamRef.current.getTracks();
        tracks.forEach((t: MediaStreamTrack) => t.stop());
        streamRef.current = null;
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  // Simple gesture detection loop
  useEffect(() => {
    if (!isPlaying || (!handLandmarkerRef.current && !recognizerRef.current) || !videoRef.current || !canvasRef.current) return;

    const detectGestures = () => {
      if (!videoRef.current || !canvasRef.current || (!handLandmarkerRef.current && !recognizerRef.current)) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      // Set canvas size to match video dimensions (only once)
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      // Try HandLandmarker first, fallback to GestureRecognizer
      let results;
      if (recognizerRef.current) {
        results = recognizerRef.current.recognizeForVideo(video, performance.now());
      } else if (handLandmarkerRef.current) {
        results = handLandmarkerRef.current.detectForVideo(video, performance.now());
      } else {
        return;
      }
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (results.landmarks && results.landmarks.length > 0) {
        // Draw hand landmarks using MediaPipe's default styling
        const drawingUtils = new DrawingUtils(ctx);
        for (const landmarks of results.landmarks) {
          drawingUtils.drawLandmarks(landmarks);
          drawingUtils.drawConnectors(landmarks);
        }
      }

      // Check for custom gestures first
      if (results.landmarks && results.landmarks.length > 0 && customGestures.length > 0) {
        const currentLandmarks = results.landmarks.map(landmarkSet => 
          landmarkSet.map(landmark => ({
            x: landmark.x,
            y: landmark.y,
            z: landmark.z
          }))
        );
        
        // Normalize landmarks for consistent comparison
        const normalizeLandmarks = (landmarks: any[][]) => {
          return landmarks.map(handLandmarks => {
            if (handLandmarks.length === 0) return handLandmarks;
            
            // Find bounding box
            let minX = Math.min(...handLandmarks.map(l => l.x));
            let maxX = Math.max(...handLandmarks.map(l => l.x));
            let minY = Math.min(...handLandmarks.map(l => l.y));
            let maxY = Math.max(...handLandmarks.map(l => l.y));
            
            const centerX = (minX + maxX) / 2;
            const centerY = (minY + maxY) / 2;
            const size = Math.max(maxX - minX, maxY - minY);
            
            if (size === 0) return handLandmarks;
            
            return handLandmarks.map(landmark => ({
              x: 0.5 + (landmark.x - centerX) / size,
              y: 0.5 + (landmark.y - centerY) / size,
              z: landmark.z
            }));
          });
        };
        
        const normalizedLandmarks = normalizeLandmarks(currentLandmarks);
        
        // Use the loaded custom gestures instead of querying database again
        const bestMatch = findBestMatchingGestureWithGestures(normalizedLandmarks, customGestures, 0.55);
        
        console.log('=== GESTURE DETECTION DEBUG ===');
        console.log('Current landmarks:', currentLandmarks.length, 'hands');
        console.log('Normalized landmarks:', normalizedLandmarks.length, 'hands');
        console.log('Custom gestures available:', customGestures.length);
        console.log('Target gesture:', currentGestureData.letter);
        console.log('Best match:', bestMatch);
        
        if (bestMatch) {
          console.log('Detected gesture:', bestMatch.gesture.letter, 'with confidence:', bestMatch.confidence);
          setDetectedGesture(bestMatch.gesture.letter);
          
          // Check if the detected custom gesture matches the current target
          if (bestMatch.gesture.letter.toLowerCase() === currentGestureData.letter.toLowerCase()) {
            console.log('CORRECT GESTURE DETECTED!');
            setIsCorrect(true);
            setScore(prevScore => prevScore + 10);
            
            // Track successful gesture completion
            const gestureTime = (Date.now() - currentGestureStartTime.current) / 1000;
            setGameStats(prev => ({
              ...prev,
              gestureTimes: [...prev.gestureTimes, gestureTime],
              gestureAccuracy: [...prev.gestureAccuracy, { 
                gesture: currentGestureData.letter, 
                correct: true, 
                time: gestureTime 
              }],
              totalCorrect: prev.totalCorrect + 1,
              totalAttempts: prev.totalAttempts + 1
            }));
            
            setTimeout(() => {
              nextGesture();
            }, 1000);
          } else {
            console.log('Wrong gesture detected:', bestMatch.gesture.letter, 'expected:', currentGestureData.letter);
            setIsCorrect(false);
            
            // Track failed attempt
            setGameStats(prev => ({
              ...prev,
              totalAttempts: prev.totalAttempts + 1
            }));
          }
        } else {
          console.log('No gesture match found with threshold 0.55');
          // Try with lower threshold for debugging
          const lowerThresholdMatch = findBestMatchingGestureWithGestures(normalizedLandmarks, customGestures, 0.1);
          if (lowerThresholdMatch) {
            console.log('Found match with lower threshold:', lowerThresholdMatch.gesture.letter, 'confidence:', lowerThresholdMatch.confidence);
          }
          // No custom gesture detected, show no detection
          setDetectedGesture('None');
          setIsCorrect(false);
        }
      } else if (recognizerRef.current && (results as any).gestures && (results as any).gestures.length > 0) {
        // Use MediaPipe's built-in gestures when no custom gestures
        const gesture = (results as any).gestures[0];
        if (gesture.length > 0) {
          const gestureName = gesture[0].categoryName;
          setDetectedGesture(gestureName);
          
          // Check if the detected gesture matches the current target
          if (gestureName.toLowerCase() === currentGestureData.letter.toLowerCase()) {
            setIsCorrect(true);
            setScore(prevScore => prevScore + 10);
            
            // Track successful gesture completion
            const gestureTime = (Date.now() - currentGestureStartTime.current) / 1000;
            setGameStats(prev => ({
              ...prev,
              gestureTimes: [...prev.gestureTimes, gestureTime],
              gestureAccuracy: [...prev.gestureAccuracy, { 
                gesture: currentGestureData.letter, 
                correct: true, 
                time: gestureTime 
              }],
              totalCorrect: prev.totalCorrect + 1,
              totalAttempts: prev.totalAttempts + 1
            }));
            
            setTimeout(() => {
              nextGesture();
            }, 1000);
          } else {
            setIsCorrect(false);
            
            // Track failed attempt
            setGameStats(prev => ({
              ...prev,
              totalAttempts: prev.totalAttempts + 1
            }));
          }
        }
      } else {
        setDetectedGesture('None');
        setIsCorrect(false);
      }

      rafRef.current = requestAnimationFrame(detectGestures);
    };

    rafRef.current = requestAnimationFrame(detectGestures);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying, currentGesture]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Time's up - show congratulations screen
      setIsPlaying(false);
      setShowCongratulations(true);
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft]);

  const startGame = () => {
    setIsPlaying(true);
    setTimeLeft(getGameTimeLimit(userId));
    setScore(0);
    setCurrentGesture(0);
    setShowCongratulations(false);
    
    // Initialize statistics tracking
    const startTime = Date.now();
    setGameStats({
      startTime,
      gestureTimes: [],
      gestureAccuracy: [],
      totalCorrect: 0,
      totalAttempts: 0
    });
    currentGestureStartTime.current = startTime;
  };

  const nextGesture = () => {
    if (currentGesture < gestures.length - 1) {
      setCurrentGesture(currentGesture + 1);
      currentGestureStartTime.current = Date.now();
    } else {
      // Game completed - show congratulations screen
      setIsPlaying(false);
      setShowCongratulations(true);
    }
  };

  const skipGesture = () => {
    nextGesture();
  };

  // Calculate final statistics
  const calculateStats = () => {
    const totalTime = (Date.now() - gameStats.startTime) / 1000;
    const averageTimePerGesture = gameStats.gestureTimes.length > 0 
      ? gameStats.gestureTimes.reduce((a, b) => a + b, 0) / gameStats.gestureTimes.length 
      : 0;
    
    // Find most accurate gesture (gesture with highest accuracy)
    const gestureAccuracyMap = new Map<string, { correct: number; total: number }>();
    gameStats.gestureAccuracy.forEach(({ gesture, correct }) => {
      const current = gestureAccuracyMap.get(gesture) || { correct: 0, total: 0 };
      gestureAccuracyMap.set(gesture, {
        correct: current.correct + (correct ? 1 : 0),
        total: current.total + 1
      });
    });

    let mostAccurateGesture = 'N/A';
    let highestAccuracy = 0;
    gestureAccuracyMap.forEach((stats, gesture) => {
      const accuracy = (stats.correct / stats.total) * 100;
      if (accuracy > highestAccuracy) {
        highestAccuracy = accuracy;
        mostAccurateGesture = gesture;
      }
    });

    const accuracyPercentage = gameStats.totalAttempts > 0 
      ? Math.round((gameStats.totalCorrect / gameStats.totalAttempts) * 100) 
      : 0;

    return {
      totalPoints: score,
      timeTaken: Math.round(totalTime),
      averageTimePerGesture: Math.round(averageTimePerGesture),
      mostAccurateGesture,
      accuracyPercentage,
      totalGestures: gameStats.totalAttempts,
      correctGestures: gameStats.totalCorrect
    };
  };

  // Handle congratulations screen actions
  const handleContinue = () => {
    // Navigate to next level or back to level selection
    onBack();
  };

  const handleRestart = () => {
    setShowCongratulations(false);
    startGame();
  };

  const handleBackToMenu = () => {
    onBack();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Safety check - don't render if no gesture data is available
  if (!currentGestureData) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-semibold text-white mb-2">{t('loadingGestures')}</h2>
          <p className="text-gray-300">{t('pleaseWait')} {level}.</p>
        </div>
      </div>
    );
  }

  // Show congratulations screen when game is completed
  if (showCongratulations) {
    return (
      <CongratulationsScreen
        stats={calculateStats()}
        level={level}
        userId={userId}
        onContinue={handleContinue}
        onRestart={handleRestart}
        onBackToMenu={handleBackToMenu}
      />
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Gesture Display */}
      <div className="flex-1 bg-gradient-to-br from-yellow-50 to-yellow-100 p-8 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-4 py-2 text-sm text-[#6813DE] hover:text-[#D4B4FF] transition-all duration-300"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
          <div className="text-2xl font-bold text-[#6813DE]">Level {level}</div>
        </div>

        {/* Gesture Display */}
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* 3D Hand Model */}
          <div className="relative mb-8">
            <div className="w-64 h-64 relative">
              {/* Hand base */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#6813DE] to-[#D4B4FF] rounded-full blur-2xl opacity-30"></div>
              <div className="absolute inset-4 bg-gradient-to-tr from-[#D4B4FF] to-[#6813DE] rounded-full blur-xl opacity-50"></div>
              
              {/* Hand shape */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-40 bg-gradient-to-b from-[#6813DE] to-[#D4B4FF] rounded-full transform rotate-12 shadow-2xl"></div>
              </div>
            </div>
          </div>

          {/* Letter Display */}
          <div className="text-center mb-8">
            <div className="text-8xl font-bold text-[#6813DE] mb-4">
              {currentGestureData.letter}
            </div>
            <div className="text-2xl font-semibold text-[#D4B4FF] mb-2">
              {currentGestureData.word}
            </div>
            <div className="text-lg text-[#6813DE]/80">
              {currentGestureData.description}
            </div>
          </div>

          {/* Progress */}
          <div className="w-full max-w-md mb-8">
            <div className="flex justify-between text-sm text-[#6813DE] mb-2">
              <span>Progress</span>
              <span>{currentGesture + 1} / {gestures.length}</span>
            </div>
            <div className="w-full bg-[#6813DE]/20 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-[#6813DE] to-[#D4B4FF] h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentGesture + 1) / gestures.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            {!isPlaying ? (
              <button
                onClick={startGame}
                className="bg-[#6813DE] hover:bg-[#D4B4FF] text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105"
              >
                Start Game
              </button>
            ) : (
              <button
                onClick={skipGesture}
                className="border border-[#6813DE] text-[#6813DE] hover:bg-[#6813DE] hover:text-white font-bold py-3 px-6 rounded-xl transition-all duration-300"
              >
                Skip Letter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Side - Webcam View */}
      <div className="flex-1 bg-gray-900 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <div className="text-2xl font-bold text-[#D4B4FF]">
            {timeLeft > 0 ? `00:${timeLeft.toString().padStart(2, '0')}` : '00:00'}
          </div>
          <div className="text-2xl font-bold text-[#D4B4FF]">
            {score} points
          </div>
        </div>

        {/* Match Indicator */}
        <div className="text-center mb-8">
          <div className="text-4xl font-bold text-[#D4B4FF]">Match</div>
        </div>

        {/* Camera Controls */}
        <div className="flex items-center justify-center p-4">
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
        </div>

        {/* Webcam Container */}
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="relative w-full h-full max-w-md" style={{ aspectRatio: '16/9' }}>
            {/* Webcam Video */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover rounded-xl border-2 border-[#6813DE]/30"
              style={{
                transform: 'scaleX(-1)', // Mirror the video
                objectFit: 'cover' // Maintain aspect ratio
              }}
            />
            
            {/* Gesture Recognition Overlay */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full rounded-xl"
              style={{
                transform: 'scaleX(-1)', // Mirror the canvas to match video
                objectFit: 'cover', // Match video sizing
                width: '100%',
                height: '100%'
              }}
            />

            {/* Webcam Status */}
            {!isWebcamReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80 rounded-xl">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-[#6813DE]/20 rounded-full flex items-center justify-center animate-pulse">
                    <svg className="w-8 h-8 text-[#D4B4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-[#D4B4FF] font-medium">Initializing Webcam...</p>
                  <p className="text-gray-400 text-sm">Please allow camera access</p>
                </div>
              </div>
            )}

            {/* Gesture Detection Feedback */}
            {isPlaying && isWebcamReady && (
              <div className="absolute top-4 left-4 right-4">
                <div className="bg-black/70 rounded-lg p-3">
                  <div className="text-sm text-gray-300 mb-1">Detected Gesture:</div>
                  <div className="text-lg font-bold text-[#D4B4FF]">
                    {detectedGesture || 'None'}
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-300">
                    <div className="font-medium">Target: {currentGestureData.letter}</div>
                    <div className="text-gray-400">{currentGestureData.description}</div>
                  </div>
                  
                  {isCorrect === true && (
                    <div className="text-green-400 text-sm mt-2 font-medium">✓ Correct! Well done!</div>
                  )}
                  {isCorrect === false && (
                    <div className="text-red-400 text-sm mt-2">✗ Try again - {currentGestureData.description}</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="p-6 text-center">
          <p className="text-[#D4B4FF] text-lg font-medium">
            Copy the gesture shown on the left
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Position your hand in the webcam view
          </p>
        </div>
      </div>
    </div>
  );
}
