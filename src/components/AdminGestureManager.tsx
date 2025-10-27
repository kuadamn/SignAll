'use client';

import { useState, useEffect, useRef } from 'react';
import {
  FilesetResolver,
  GestureRecognizer,
  HandLandmarker,
  DrawingUtils,
} from '@mediapipe/tasks-vision';
import { 
  getGesturesByLevel, 
  saveGesture, 
  updateGesture, 
  deleteGesture,
  findBestMatchingGesture,
  calculateGestureSimilarity,
  type GestureData,
  type GestureLandmark 
} from '@/lib/gestureDatabase-client';

type AdminGestureManagerProps = {
  level: number;
  onBack: () => void;
  currentUserId: string;
};

export default function AdminGestureManager({ level, onBack, currentUserId }: AdminGestureManagerProps) {
  const [gestures, setGestures] = useState<GestureData[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isWebcamReady, setIsWebcamReady] = useState(false);
  const [editingGesture, setEditingGesture] = useState<GestureData | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGesture, setNewGesture] = useState({
    type: '', // 'letter', 'number', 'word', 'phrase'
    letter: '',
    word: '',
    description: '',
    hand: '' // 'left', 'right', 'both'
  });
  const [recordedLandmarks, setRecordedLandmarks] = useState<GestureLandmark[][][]>([]);
  const [testingGesture, setTestingGesture] = useState<GestureData | null>(null);
  const [accuracyScore, setAccuracyScore] = useState<number>(0);
  const [isTesting, setIsTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [handsDetected, setHandsDetected] = useState<number>(0);
  const [debugCounter, setDebugCounter] = useState<number>(0);
  
  // Camera control state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const recognizerRef = useRef<GestureRecognizer | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const rafRef = useRef<number | null>(null);

  // Load gestures for this level
  useEffect(() => {
    const loadGestures = async () => {
      try {
        const levelGestures = await getGesturesByLevel(level);
        setGestures(levelGestures);
      } catch (error) {
        console.error('Failed to load gestures:', error);
        setGestures([]);
      }
    };
    loadGestures();
  }, [level]);

  // Initialize MediaPipe
  useEffect(() => {
    const initializeMediaPipe = async () => {
      // Add a small delay to ensure component is fully mounted
      await new Promise(resolve => setTimeout(resolve, 100));
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        
        // Initialize GestureRecognizer for single-hand gestures
        const gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO"
        });
        
        // Initialize HandLandmarker for multi-hand detection
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2, // Detect up to 2 hands
          minHandDetectionConfidence: 0.3,
          minHandPresenceConfidence: 0.3,
          minTrackingConfidence: 0.3
        });
        
        recognizerRef.current = gestureRecognizer;
        handLandmarkerRef.current = handLandmarker;
        console.log('MediaPipe initialized successfully');
        console.log('HandLandmarker ready:', !!handLandmarkerRef.current);
        console.log('GestureRecognizer ready:', !!recognizerRef.current);
      } catch (error) {
        console.error('Failed to initialize MediaPipe:', error);
        // Try to initialize just the gesture recognizer as fallback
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
          recognizerRef.current = gestureRecognizer;
          console.log('Fallback: GestureRecognizer initialized');
        } catch (fallbackError) {
          console.error('Fallback initialization also failed:', fallbackError);
        }
      }
    };

    initializeMediaPipe();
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
            console.log('Webcam ready, video dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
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

  // Gesture detection and recording
  useEffect(() => {
    if (!isWebcamReady || (!handLandmarkerRef.current && !recognizerRef.current) || !videoRef.current || !canvasRef.current) return;
    
    const detectGestures = () => {
      if (!videoRef.current || !canvasRef.current || (!handLandmarkerRef.current && !recognizerRef.current)) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      // Set canvas size to match video dimensions (only when needed)
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      // Try HandLandmarker first, fallback to GestureRecognizer (same as GameLayout)
      let results;
      if (handLandmarkerRef.current) {
        results = handLandmarkerRef.current.detectForVideo(video, performance.now());
      } else if (recognizerRef.current) {
        results = recognizerRef.current.recognizeForVideo(video, performance.now());
      } else {
        return;
      }
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (results.landmarks && results.landmarks.length > 0) {
        // Update hands detected count
        setHandsDetected(results.landmarks.length);
        
        // Draw hand landmarks using MediaPipe's default styling
        const drawingUtils = new DrawingUtils(ctx);
        for (const landmarks of results.landmarks) {
          drawingUtils.drawLandmarks(landmarks);
          drawingUtils.drawConnectors(landmarks);
        }

        // Record landmarks if recording
        if (isRecording && results.landmarks && results.landmarks.length > 0) {
          // Collect all hand landmarks for this frame and normalize them
          const frameLandmarks = results.landmarks.map(landmarkSet => 
            normalizeLandmarks(landmarkSet.map(landmark => ({
              x: landmark.x,
              y: landmark.y,
              z: landmark.z
            })))
          );
          
          // Store the entire frame as a single entry (not individual hands)
          setRecordedLandmarks(prev => {
            const newLandmarks = [...prev, frameLandmarks];
            // Log every 10 frames to avoid spam
            if (newLandmarks.length % 10 === 0) {
              console.log('Recording progress:', newLandmarks.length, 'frames captured');
              console.log('Normalized landmarks sample:', frameLandmarks[0]?.slice(0, 3));
            }
            return newLandmarks;
          });
        }

        // Test gesture accuracy if testing
        if (isTesting && testingGesture && results.landmarks.length > 0) {
          console.log('=== TESTING ACTIVE ===');
          console.log('isTesting:', isTesting);
          console.log('testingGesture:', testingGesture?.letter);
          console.log('results.landmarks.length:', results.landmarks.length);
          console.log('Using stored landmarks for testing:', testingGesture.landmarks.length, 'frames');
          
          // Check if stored landmarks are already normalized
          const storedLandmarks = testingGesture.landmarks[0]?.[0];
          const isStoredNormalized = storedLandmarks && storedLandmarks.length > 0 && 
            storedLandmarks.every(l => l.x >= 0 && l.x <= 1 && l.y >= 0 && l.y <= 1 && l.z >= 0 && l.z <= 1);
          
          console.log('Stored landmarks normalization check:', {
            isStoredNormalized,
            sampleStoredLandmark: storedLandmarks?.[0],
            storedRange: storedLandmarks ? {
              minX: Math.min(...storedLandmarks.map(l => l.x)),
              maxX: Math.max(...storedLandmarks.map(l => l.x)),
              minY: Math.min(...storedLandmarks.map(l => l.y)),
              maxY: Math.max(...storedLandmarks.map(l => l.y))
            } : null
          });
          
          // Normalize current landmarks to consistent coordinate system
          const currentLandmarks = results.landmarks.map(landmarkSet => 
            normalizeToConsistentSystem(landmarkSet.map(landmark => ({
              x: landmark.x,
              y: landmark.y,
              z: landmark.z
            })))
          );
          
          console.log('Current landmarks after normalization:', currentLandmarks[0]?.slice(0, 3));
          
          // Direct comparison with the specific gesture being tested
          console.log('Testing gesture:', testingGesture.letter);
          console.log('Current landmarks:', currentLandmarks.length, 'hands');
          console.log('Current landmarks structure:', currentLandmarks);
          console.log('Testing gesture landmarks:', testingGesture.landmarks.length, 'hands');
          console.log('Testing gesture landmarks structure:', testingGesture.landmarks);
          
          // Calculate similarity by comparing current frame with stored frames
          let bestSimilarity = 0;
          
          // Sample a few representative frames from the stored gesture
          const sampleSize = Math.min(5, testingGesture.landmarks.length);
          const step = Math.max(1, Math.floor(testingGesture.landmarks.length / sampleSize));
          const sampledFrames = [];
          
          for (let i = 0; i < testingGesture.landmarks.length; i += step) {
            // Ensure stored landmarks are in consistent coordinate system
            const normalizedFrame = testingGesture.landmarks[i].map(hand => 
              normalizeToConsistentSystem(hand)
            );
            sampledFrames.push(normalizedFrame);
            if (sampledFrames.length >= sampleSize) break;
          }
          
          console.log('Testing with gesture-specific landmarks:', {
            gestureLetter: testingGesture.letter,
            totalStoredFrames: testingGesture.landmarks.length,
            sampledFrames: sampledFrames.length,
            currentRecordedFrames: recordedLandmarks.length
          });
          
          // Verify we're using the correct gesture's landmarks
          console.log('Gesture ID being tested:', testingGesture.id);
          console.log('First stored frame sample:', testingGesture.landmarks[0]?.[0]?.slice(0, 3));
          console.log('Current recordedLandmarks length:', recordedLandmarks.length);
          
          // Ensure we're not accidentally using recordedLandmarks
          if (recordedLandmarks.length > 0) {
            console.warn('WARNING: recordedLandmarks is not empty during testing! This might cause wrong gesture testing.');
            console.warn('Current recordedLandmarks length:', recordedLandmarks.length);
            console.warn('This should be 0 during testing!');
            
            // Only clear if we're not in editing mode
            if (!editingGesture) {
              console.warn('FORCING recordedLandmarks to empty array to prevent wrong testing!');
              setRecordedLandmarks([]);
              return; // Skip this frame of testing
            } else {
              console.warn('In editing mode - preserving recordedLandmarks, but this might cause wrong testing results');
              // Don't clear landmarks when editing, but warn about potential issues
            }
          }
          
          // Verify we're using the correct gesture's stored landmarks
          console.log('Testing verification:', {
            testingGestureLetter: testingGesture.letter,
            testingGestureId: testingGesture.id,
            storedLandmarksLength: testingGesture.landmarks.length,
            recordedLandmarksLength: recordedLandmarks.length,
            usingStoredData: testingGesture.landmarks.length > 0,
            usingRecordedData: recordedLandmarks.length > 0
          });
          
          console.log('Stored landmarks sample:', sampledFrames[0]?.[0]?.slice(0, 3));
          
          // Check coordinate ranges
          const currentRange = {
            minX: Math.min(...currentLandmarks[0]?.map(l => l.x) || [0]),
            maxX: Math.max(...currentLandmarks[0]?.map(l => l.x) || [0]),
            minY: Math.min(...currentLandmarks[0]?.map(l => l.y) || [0]),
            maxY: Math.max(...currentLandmarks[0]?.map(l => l.y) || [0])
          };
          const storedRange = {
            minX: Math.min(...sampledFrames[0]?.[0]?.map(l => l.x) || [0]),
            maxX: Math.max(...sampledFrames[0]?.[0]?.map(l => l.x) || [0]),
            minY: Math.min(...sampledFrames[0]?.[0]?.map(l => l.y) || [0]),
            maxY: Math.max(...sampledFrames[0]?.[0]?.map(l => l.y) || [0])
          };
          console.log('Current landmarks range:', currentRange);
          console.log('Stored landmarks range:', storedRange);
          
          console.log('Sampling', sampledFrames.length, 'frames from', testingGesture.landmarks.length, 'total frames');
          console.log('Current frame has', currentLandmarks.length, 'hands');
          console.log('Sample frame has', sampledFrames[0]?.length || 0, 'hands');
          console.log('Current landmarks sample:', currentLandmarks[0]?.slice(0, 3));
          console.log('Stored landmarks sample:', sampledFrames[0]?.[0]?.slice(0, 3));
          
          // Use the improved similarity calculation from gestureDatabase-client
          bestSimilarity = calculateGestureSimilarity(currentLandmarks, sampledFrames);
          
          console.log('Using improved similarity calculation:', {
            currentHands: currentLandmarks.length,
            storedFrames: sampledFrames.length,
            bestSimilarity
          });
          
          const accuracy = Math.round(bestSimilarity * 100);
          console.log('Best similarity:', bestSimilarity);
          console.log('Accuracy:', accuracy + '%');
          console.log('=== TESTING RESULT ===', {
            bestSimilarity,
            accuracy,
            currentHands: currentLandmarks.length,
            storedFrames: sampledFrames.length,
            comparisons: sampledFrames.length * currentLandmarks.length,
            testingGestureLetter: testingGesture.letter,
            testingGestureId: testingGesture.id,
            usingCorrectGesture: true
          });
          
          setAccuracyScore(accuracy);
        }
        } else {
          setHandsDetected(0);
          if (isTesting) {
            console.log('No hands detected during testing');
          }
        }

      rafRef.current = requestAnimationFrame(detectGestures);
    };

    rafRef.current = requestAnimationFrame(detectGestures);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isWebcamReady, isRecording, isTesting, testingGesture]);

  const startRecording = () => {
    console.log('=== STARTING RECORDING ===');
    console.log('editingGesture:', editingGesture?.letter);
    console.log('Current recordedLandmarks length:', recordedLandmarks.length);
    
    if (editingGesture) {
      console.log('In editing mode - preserving existing landmarks until new ones are recorded');
      // Don't clear landmarks when editing - let the new recording replace them
    } else {
      console.log('Creating new gesture - clearing landmarks');
      setRecordedLandmarks([]);
    }
    
    setIsRecording(true);
    setStatusMessage('Recording gesture... Make your gesture and hold it steady for 3 seconds');
  };

  const stopRecording = () => {
    console.log('=== STOPPING RECORDING ===');
    console.log('Current recordedLandmarks length:', recordedLandmarks.length);
    console.log('Current recordedLandmarks sample:', recordedLandmarks.slice(0, 2));
    setIsRecording(false);
    
    // Check landmarks after a short delay to see if they persist
    setTimeout(() => {
      console.log('=== AFTER STOPPING RECORDING (100ms later) ===');
      console.log('recordedLandmarks length:', recordedLandmarks.length);
      console.log('recordedLandmarks sample:', recordedLandmarks.slice(0, 2));
    }, 100);
  };

  // Update status message when recording stops and landmarks are available
  useEffect(() => {
    if (!isRecording && recordedLandmarks.length > 0) {
      setStatusMessage(`Recording stopped. Captured ${recordedLandmarks.length} frames.`);
    }
  }, [isRecording, recordedLandmarks.length]);

  // Monitor testingGesture changes
  useEffect(() => {
    console.log('=== TESTING GESTURE STATE CHANGED ===');
    console.log('New testingGesture:', testingGesture?.letter);
    console.log('isTesting:', isTesting);
    console.log('Full testingGesture object:', testingGesture);
  }, [testingGesture, isTesting]);

  const startTesting = async (gesture: GestureData) => {
    console.log('=== STARTING TEST ===');
    console.log('RECEIVED GESTURE PARAMETER:', gesture);
    console.log('Gesture letter:', gesture.letter);
    console.log('Gesture ID:', gesture.id);
    console.log('Gesture word:', gesture.word);
    console.log('Gesture description:', gesture.description);
    console.log('Total stored landmarks:', gesture.landmarks.length);
    console.log('First few stored landmarks:', gesture.landmarks.slice(0, 3));
    console.log('Landmark structure analysis:');
    gesture.landmarks.forEach((frame, index) => {
      console.log(`Frame ${index}:`, frame.length, 'hands');
      if (index < 2) { // Only show first 2 frames to avoid spam
        console.log(`  Frame ${index} first hand:`, frame[0]?.slice(0, 3));
        console.log(`  Frame ${index} hand count:`, frame.length);
      }
    });
    
    // Check if this gesture shares references with other gestures
    const allGestures = await getGesturesByLevel(level);
    console.log('All gestures in level:', allGestures.map(g => ({ id: g.id, letter: g.letter })));
    
    // Check for reference sharing
    allGestures.forEach(otherGesture => {
      if (otherGesture.id !== gesture.id) {
        const isSharing = gesture.landmarks === otherGesture.landmarks;
        console.log(`Gesture ${gesture.letter} shares landmarks with ${otherGesture.letter}:`, isSharing);
        if (isSharing) {
          console.error('REFERENCE SHARING DETECTED!', {
            gesture1: gesture.letter,
            gesture2: otherGesture.letter,
            sameReference: gesture.landmarks === otherGesture.landmarks
          });
        }
      }
    });
    
    // Only clear recordedLandmarks if we're not in editing mode
    if (!editingGesture) {
      console.log('Not in editing mode, clearing recordedLandmarks for testing');
      setRecordedLandmarks([]);
    } else {
      console.log('In editing mode, preserving recordedLandmarks for potential update');
    }
    
    console.log('BEFORE setting testingGesture state');
    console.log('Current testingGesture state:', testingGesture?.letter);
    console.log('Setting testingGesture to:', gesture.letter);
    console.log('Gesture being set:', gesture);
    
    setTestingGesture(gesture);
    setIsTesting(true);
    setAccuracyScore(0);
    setStatusMessage(`Testing gesture: ${gesture.letter} - ${gesture.word}`);
    
    console.log('AFTER setting testingGesture state');
    console.log('New testingGesture should be:', gesture.letter);
    
    // Force a re-render to ensure state is updated
    setTimeout(() => {
      console.log('VERIFICATION: testingGesture state after timeout:', testingGesture?.letter);
      console.log('Expected:', gesture.letter);
      if (testingGesture?.letter !== gesture.letter) {
        console.error('STATE MISMATCH: testingGesture is not updated correctly!');
        console.error('Current testingGesture:', testingGesture?.letter);
        console.error('Expected:', gesture.letter);
      }
    }, 100);
    
    // Only clear recordedLandmarks if we're not in editing mode
    if (!editingGesture) {
      setRecordedLandmarks([]);
      console.log('Cleared recordedLandmarks for testing - using gesture stored data');
      
      // Force clear the state multiple times (only if not editing)
      setTimeout(() => {
        if (!editingGesture) {
          setRecordedLandmarks([]);
          console.log('Force cleared recordedLandmarks after timeout 1');
        } else {
          console.log('Skipped clearing recordedLandmarks after timeout 1 (editing mode)');
        }
      }, 50);
      
      setTimeout(() => {
        if (!editingGesture) {
          setRecordedLandmarks([]);
          console.log('Force cleared recordedLandmarks after timeout 2');
        } else {
          console.log('Skipped clearing recordedLandmarks after timeout 2 (editing mode)');
        }
      }, 100);
      
      setTimeout(() => {
        if (!editingGesture) {
          setRecordedLandmarks([]);
          console.log('Force cleared recordedLandmarks after timeout 3');
        } else {
          console.log('Skipped clearing recordedLandmarks after timeout 3 (editing mode)');
        }
      }, 200);
    } else {
      console.log('Preserving recordedLandmarks for editing mode');
    }
    console.log('Gesture being tested:', {
      id: gesture.id,
      letter: gesture.letter,
      landmarksLength: gesture.landmarks.length,
      firstFrameLength: gesture.landmarks[0]?.length,
      firstHandLength: gesture.landmarks[0]?.[0]?.length,
      sampleLandmark: gesture.landmarks[0]?.[0]?.[0]
    });
    
    // Verify the gesture has its own stored landmarks
    console.log('Gesture stored landmarks verification:', {
      gestureLetter: gesture.letter,
      gestureId: gesture.id,
      hasStoredLandmarks: gesture.landmarks.length > 0,
      storedFrames: gesture.landmarks.length,
      firstFrameHands: gesture.landmarks[0]?.length || 0,
      firstHandLandmarks: gesture.landmarks[0]?.[0]?.length || 0
    });
  };

  const stopTesting = () => {
    setIsTesting(false);
    setTestingGesture(null);
    setAccuracyScore(0);
    setStatusMessage('');
  };

  // Check if landmarks are already normalized (in 0-1 range)
  const isNormalized = (landmarks: GestureLandmark[]): boolean => {
    if (landmarks.length === 0) return true;
    
    for (const landmark of landmarks) {
      if (landmark.x < 0 || landmark.x > 1 || landmark.y < 0 || landmark.y > 1 || landmark.z < 0 || landmark.z > 1) {
        return false;
      }
    }
    return true;
  };

  // Normalize landmarks to a consistent coordinate system (0-1 range, centered at 0.5)
  const normalizeToConsistentSystem = (landmarks: GestureLandmark[]): GestureLandmark[] => {
    if (landmarks.length === 0) return landmarks;
    
    // If already normalized, return as-is
    if (isNormalized(landmarks)) {
      return landmarks;
    }
    
    // Normalize to 0-1 range, centered at 0.5
    return normalizeLandmarks(landmarks);
  };

  // Normalize landmarks to be relative to hand position and size
  const normalizeLandmarks = (landmarks: GestureLandmark[]): GestureLandmark[] => {
    if (landmarks.length === 0) return landmarks;
    
    // If already normalized, return as-is
    if (isNormalized(landmarks)) {
      console.log('Landmarks already normalized, skipping normalization');
      return landmarks;
    }
    
    console.log('Normalizing landmarks...');
    
    // Find the bounding box of the hand
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    
    for (const landmark of landmarks) {
      minX = Math.min(minX, landmark.x);
      maxX = Math.max(maxX, landmark.x);
      minY = Math.min(minY, landmark.y);
      maxY = Math.max(maxY, landmark.y);
      minZ = Math.min(minZ, landmark.z);
      maxZ = Math.max(maxZ, landmark.z);
    }
    
    // Calculate hand center and size
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;
    const handSize = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
    
    // Normalize to relative coordinates (0-1 range, centered at 0.5)
    return landmarks.map(landmark => ({
      x: handSize > 0 ? (landmark.x - centerX) / handSize + 0.5 : 0.5,
      y: handSize > 0 ? (landmark.y - centerY) / handSize + 0.5 : 0.5,
      z: handSize > 0 ? (landmark.z - centerZ) / handSize + 0.5 : 0.5
    }));
  };

  const saveNewGesture = async () => {
    if (recordedLandmarks.length === 0) {
      alert('Please record a gesture first');
      return;
    }

    if (!newGesture.hand) {
      alert('Please select a hand first');
      return;
    }

    if (!newGesture.type) {
      alert('Please select a gesture type first');
      return;
    }

    if (!newGesture.letter || !newGesture.description) {
      alert('Please fill in all required fields');
      return;
    }

    // Create a deep copy of landmarks to ensure complete isolation
    const deepCopyLandmarks = recordedLandmarks.map(frame => 
      frame.map(hand => 
        hand.map(landmark => ({ ...landmark }))
      )
    );
    
    console.log('Saving gesture with landmarks:', {
      letter: newGesture.letter,
      landmarksLength: deepCopyLandmarks.length,
      firstFrameLength: deepCopyLandmarks[0]?.length,
      firstHandLength: deepCopyLandmarks[0]?.[0]?.length,
      sampleLandmark: deepCopyLandmarks[0]?.[0]?.[0]
    });

    try {
      const gesture = await saveGesture({
        level,
        letter: newGesture.letter,
        word: newGesture.word || newGesture.letter, // Use letter as word if word is empty
        description: newGesture.description,
        landmarks: deepCopyLandmarks, // Use manual deep copy instead of JSON
        createdBy: currentUserId,
        isActive: true,
        hand: newGesture.hand // Include hand selection
      });

      // Reload gestures from database to ensure consistency
      const updatedGestures = await getGesturesByLevel(level);
      setGestures(updatedGestures);
      setShowCreateForm(false);
      setNewGesture({ type: '', letter: '', word: '', description: '', hand: '' });
      setRecordedLandmarks([]);
      
      // Verify the gesture was saved with its own landmarks
      if (gesture) {
        console.log('Gesture saved with landmarks:', {
          letter: gesture.letter,
          id: gesture.id,
          landmarksLength: gesture.landmarks.length,
          sampleLandmark: gesture.landmarks[0]?.[0]?.[0]
        });
      }
      
      // Verify all gestures have their own landmarks
      console.log('All gestures after save:', updatedGestures.map(g => ({
        letter: g.letter,
        id: g.id,
        landmarksLength: g.landmarks.length,
        firstLandmark: g.landmarks[0]?.[0]?.[0]
      })));
    } catch (error) {
      console.error('Failed to save gesture:', error);
      alert('Failed to save gesture. Please try again.');
    }
  };

  const handleEdit = (gesture: GestureData) => {
    setEditingGesture(gesture);
    setNewGesture({
      type: 'letter', // Default to letter for editing
      letter: gesture.letter,
      word: gesture.word,
      description: gesture.description,
      hand: gesture.hand
    });
    // Load the gesture's stored landmarks for editing (create a deep copy to avoid reference sharing)
    const deepCopyLandmarks = gesture.landmarks.map(frame => 
      frame.map(hand => 
        hand.map(landmark => ({ ...landmark }))
      )
    );
    setRecordedLandmarks(deepCopyLandmarks);
    console.log('Loaded gesture landmarks for editing:', gesture.letter, deepCopyLandmarks.length, 'frames');
    console.log('Deep copy verification:', {
      originalLength: gesture.landmarks.length,
      copyLength: deepCopyLandmarks.length,
      sameReference: gesture.landmarks === deepCopyLandmarks
    });
    setShowCreateForm(true);
  };

  const handleUpdate = async () => {
    console.log('=== HANDLE UPDATE CALLED ===');
    console.log('editingGesture:', editingGesture?.letter);
    console.log('recordedLandmarks.length:', recordedLandmarks.length);
    console.log('recordedLandmarks sample:', recordedLandmarks.slice(0, 2));
    
    if (!editingGesture) {
      console.log('No editingGesture, returning');
      return;
    }

    if (recordedLandmarks.length === 0) {
      console.log('ERROR: recordedLandmarks is empty, cannot update');
      console.log('This means the landmarks were cleared after recording');
      console.log('editingGesture:', editingGesture?.letter);
      console.log('isRecording:', isRecording);
      console.log('isTesting:', isTesting);
      alert('Please record a new gesture first. The recorded landmarks were lost - this might be due to testing or other operations clearing the data.');
      return;
    }

    // Create a deep copy of landmarks to ensure complete isolation
    const deepCopyLandmarks = recordedLandmarks.map(frame => 
      frame.map(hand => 
        hand.map(landmark => ({ ...landmark }))
      )
    );
    
    console.log('Updating gesture with landmarks:', {
      id: editingGesture.id,
      letter: newGesture.letter,
      landmarksLength: deepCopyLandmarks.length,
      firstFrameLength: deepCopyLandmarks[0]?.length,
      firstHandLength: deepCopyLandmarks[0]?.[0]?.length,
      sampleLandmark: deepCopyLandmarks[0]?.[0]?.[0]
    });

    try {
      await updateGesture(editingGesture.id, {
        letter: newGesture.letter,
        word: newGesture.word || newGesture.letter,
        description: newGesture.description,
        landmarks: deepCopyLandmarks // Use manual deep copy instead of JSON
      });

      // Reload gestures from database to ensure consistency
      const updatedGestures = await getGesturesByLevel(level);
      setGestures(updatedGestures);

      setEditingGesture(null);
      setShowCreateForm(false);
      setNewGesture({ type: '', letter: '', word: '', description: '', hand: '' });
      setRecordedLandmarks([]);
      
      // Verify the gesture was updated with its own landmarks
      console.log('Gesture updated with landmarks:', {
        letter: newGesture.letter,
        id: editingGesture.id,
        landmarksLength: deepCopyLandmarks.length,
        sampleLandmark: deepCopyLandmarks[0]?.[0]?.[0]
      });
      
      // Verify all gestures have their own landmarks
      console.log('All gestures after update:', updatedGestures.map(g => ({
        letter: g.letter,
        id: g.id,
        landmarksLength: g.landmarks.length,
        firstLandmark: g.landmarks[0]?.[0]?.[0]
      })));
    } catch (error) {
      console.error('Failed to update gesture:', error);
      alert('Failed to update gesture. Please try again.');
    }
  };

  const handleDelete = async (gestureId: string) => {
    if (confirm('Are you sure you want to delete this gesture?')) {
      try {
        await deleteGesture(gestureId);
        // Reload gestures from database to ensure consistency
        const updatedGestures = await getGesturesByLevel(level);
        setGestures(updatedGestures);
      } catch (error) {
        console.error('Failed to delete gesture:', error);
        alert('Failed to delete gesture. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen gradient-bg p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white transition-all duration-300 border border-white/20 rounded-lg hover:border-white/40 glass hover-glow"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </button>
            <h1 className="text-4xl font-bold text-gradient">Level {level} Gesture Manager</h1>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary px-6 py-3 text-lg font-semibold hover-lift hover-glow"
          >
            Add New Gesture
          </button>
        </div>

        {statusMessage && (
          <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 text-center">
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Gesture List */}
          <div className="card-futuristic p-6">
            <h2 className="text-2xl font-semibold text-white mb-6">
              Existing Gestures ({gestures.length})
            </h2>
            <div className="space-y-4">
              {gestures.map((gesture, index) => {
                console.log(`Rendering gesture ${index}:`, gesture.letter, gesture.id);
                return (
                <div key={gesture.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-white font-medium text-lg">{gesture.letter}</h3>
                      <p className="text-gray-300 text-sm">{gesture.word}</p>
                      <p className="text-gray-400 text-xs">{gesture.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          gesture.hand === 'left' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                          gesture.hand === 'right' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
                          'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        }`}>
                          {gesture.hand === 'left' ? '👈 Left Hand' :
                           gesture.hand === 'right' ? '👉 Right Hand' :
                           '🤲 Both Hands'}
                        </span>
                        <p className="text-gray-500 text-xs">
                          Created: {new Date(gesture.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          console.log('=== TEST BUTTON CLICKED ===');
                          console.log('Button clicked for gesture:', gesture.letter);
                          console.log('Gesture ID:', gesture.id);
                          console.log('Gesture object:', gesture);
                          startTesting(gesture);
                        }}
                        className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                      >
                        Test
                      </button>
                      <button
                        onClick={() => handleEdit(gesture)}
                        className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(gesture.id)}
                        className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
              {gestures.length === 0 && (
                <p className="text-gray-400 text-center py-8">No gestures created yet.</p>
              )}
            </div>
          </div>

          {/* Webcam and Recording */}
          <div className="card-futuristic p-6">
            <h2 className="text-2xl font-semibold text-white mb-6">
              {editingGesture ? 'Edit Gesture' : 'Create New Gesture'}
            </h2>
            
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

            {/* Webcam Feed */}
            <div className="relative mb-6" style={{ aspectRatio: '16/9' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover rounded-xl border-2 border-[#6813DE]/30"
                style={{
                  transform: 'scaleX(-1)',
                  objectFit: 'cover'
                }}
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full rounded-xl"
                style={{
                  transform: 'scaleX(-1)'
                }}
              />
              
              {/* Recording Indicator */}
              {isRecording && (
                <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-2 rounded-lg font-semibold flex items-center gap-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                  Recording... ({recordedLandmarks.length} frames)
                </div>
              )}
              
              {/* Hand Detection Status */}
              <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-2 rounded-lg">
                {handsDetected} Hand{handsDetected !== 1 ? 's' : ''} Detected
              </div>
              
              
              {!isWebcamReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80 rounded-xl">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-[#6813DE]/20 rounded-full flex items-center justify-center animate-pulse">
                      <svg className="w-8 h-8 text-[#D4B4FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-[#D4B4FF] font-medium">Initializing Webcam...</p>
                  </div>
                </div>
              )}


              {/* Testing Status Overlay */}
              {isTesting && testingGesture && (
                <div className="absolute top-4 right-4 bg-black/70 text-white p-4 rounded-lg">
                  <div className="text-center">
                    <h3 className="font-semibold text-lg mb-2">Testing: {testingGesture.letter}</h3>
                    <div className="text-3xl font-bold mb-2">
                      <span className={accuracyScore >= 70 ? 'text-green-400' : accuracyScore >= 40 ? 'text-yellow-400' : 'text-red-400'}>
                        {accuracyScore}%
                      </span>
                    </div>
                    <div className="text-sm text-gray-300">
                      {accuracyScore >= 70 ? 'Excellent!' : accuracyScore >= 40 ? 'Good' : 'Try Again'}
                    </div>
                    <div className="mt-2">
                      <div className="w-32 h-2 bg-gray-600 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${
                            accuracyScore >= 70 ? 'bg-green-400' : accuracyScore >= 40 ? 'bg-yellow-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${Math.min(accuracyScore, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Testing Controls */}
            {isTesting && testingGesture && (
              <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-green-300 font-semibold">Testing Gesture: {testingGesture.letter} - {testingGesture.word}</h3>
                    <p className="text-green-200 text-sm">{testingGesture.description}</p>
                  </div>
                  <button
                    onClick={stopTesting}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    Stop Testing
                  </button>
                </div>
              </div>
            )}

            {/* Recording Controls */}
            <div className="mb-6">
              <div className="flex gap-4 mb-4">
                <button
                  onClick={startRecording}
                  disabled={isRecording}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                    isRecording 
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                      : 'bg-red-600 hover:bg-red-700 text-white hover-lift'
                  }`}
                >
                  {isRecording ? 'Recording...' : 'Start Recording'}
                </button>
                <button
                  onClick={stopRecording}
                  disabled={!isRecording}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                    !isRecording 
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700 text-white hover-lift'
                  }`}
                >
                  Stop Recording
                </button>
              </div>
              
              {isRecording && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3">
                  <p className="text-red-300 text-sm">
                    🔴 Recording gesture... Make your gesture and hold it steady for 3 seconds
                  </p>
                </div>
              )}
              
              {recordedLandmarks.length > 0 && (
                <div className="bg-green-500/20 border border-green-500/50 rounded-lg p-3">
                  <p className="text-green-300 text-sm">
                    ✅ Gesture recorded! ({recordedLandmarks.length} frames captured)
                  </p>
                </div>
              )}
            </div>

            {/* Form */}
            {showCreateForm && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select Hand
                  </label>
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, hand: 'left' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.hand === 'left'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Left Hand
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, hand: 'right' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.hand === 'right'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Right Hand
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, hand: 'both' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.hand === 'both'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Both Hands
                    </button>
                  </div>
                </div>

                {newGesture.hand && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Select Gesture Type
                    </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, type: 'letter' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.type === 'letter'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Letter
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, type: 'number' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.type === 'number'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Number
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, type: 'word' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.type === 'word'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Word
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewGesture(prev => ({ ...prev, type: 'phrase' }))}
                      className={`px-4 py-3 rounded-lg border-2 transition-all duration-300 ${
                        newGesture.type === 'phrase'
                          ? 'border-[#6813DE] bg-[#6813DE]/20 text-white'
                          : 'border-gray-600 text-gray-300 hover:border-[#6813DE]/50'
                      }`}
                    >
                      Phrase
                    </button>
                  </div>
                  </div>
                )}

                {newGesture.type && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        {newGesture.type === 'letter' && 'Letter'}
                        {newGesture.type === 'number' && 'Number'}
                        {newGesture.type === 'word' && 'Word'}
                        {newGesture.type === 'phrase' && 'Phrase'}
                      </label>
                      <input
                        type="text"
                        value={newGesture.letter}
                        onChange={(e) => setNewGesture(prev => ({ ...prev, letter: e.target.value }))}
                        className="w-full px-4 py-3 rounded-lg border glass text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6813DE] focus:border-transparent transition-all duration-300 border-[#6813DE]/30"
                        placeholder={
                          newGesture.type === 'letter' ? 'e.g., A, B, C' :
                          newGesture.type === 'number' ? 'e.g., 1, 2, 3' :
                          newGesture.type === 'word' ? 'e.g., Hello, World' :
                          'e.g., Good morning, How are you'
                        }
                      />
                    </div>

                    {(newGesture.type === 'word' || newGesture.type === 'phrase') && (
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Associated Word/Phrase
                        </label>
                        <input
                          type="text"
                          value={newGesture.word}
                          onChange={(e) => setNewGesture(prev => ({ ...prev, word: e.target.value }))}
                          className="w-full px-4 py-3 rounded-lg border glass text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6813DE] focus:border-transparent transition-all duration-300 border-[#6813DE]/30"
                          placeholder={
                            newGesture.type === 'word' ? 'e.g., Apple, World' :
                            'e.g., Good morning, How are you'
                          }
                        />
                      </div>
                    )}
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Description
                      </label>
                      <input
                        type="text"
                        value={newGesture.description}
                        onChange={(e) => setNewGesture(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-4 py-3 rounded-lg border glass text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6813DE] focus:border-transparent transition-all duration-300 border-[#6813DE]/30"
                        placeholder={
                          newGesture.type === 'letter' ? 'e.g., Make a fist with thumb sticking out' :
                          newGesture.type === 'number' ? 'e.g., Hold up one finger' :
                          newGesture.type === 'word' ? 'e.g., Wave hello with your hand' :
                          'e.g., Make a peace sign with two fingers'
                        }
                      />
                    </div>
                  </>
                )}
                
                {newGesture.type && (
                  <div className="flex gap-4">
                    <button
                      onClick={editingGesture ? handleUpdate : saveNewGesture}
                      className="btn-primary px-6 py-3 text-lg font-semibold hover-lift hover-glow"
                    >
                      {editingGesture ? 'Update Gesture' : 'Save Gesture'}
                    </button>
                  </div>
                )}
                
                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setEditingGesture(null);
                      setNewGesture({ type: '', letter: '', word: '', description: '', hand: '' });
                      setRecordedLandmarks([]);
                    }}
                    className="px-6 py-3 text-lg font-semibold border border-gray-500 text-gray-300 hover:text-white hover:border-white rounded-lg transition-all duration-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
