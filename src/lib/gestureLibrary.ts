// Custom gesture library for sign language recognition
// This defines the expected hand poses and movements for each gesture

export interface GestureDefinition {
  name: string;
  description: string;
  handPose: {
    thumb: 'extended' | 'bent' | 'tucked';
    index: 'extended' | 'bent' | 'tucked';
    middle: 'extended' | 'bent' | 'tucked';
    ring: 'extended' | 'bent' | 'tucked';
    pinky: 'extended' | 'bent' | 'tucked';
  };
  movement?: {
    type: 'wave' | 'nod' | 'shake' | 'point' | 'circle' | 'none';
    direction?: 'up' | 'down' | 'left' | 'right' | 'forward' | 'backward';
    speed?: 'slow' | 'medium' | 'fast';
  };
  tolerance: number; // How strict the matching should be (0-1)
}

export const GESTURE_LIBRARY: Record<string, GestureDefinition> = {
  // Letters A-Z
  'A': {
    name: 'A',
    description: 'Make a fist with thumb tucked',
    handPose: {
      thumb: 'tucked',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'B': {
    name: 'B',
    description: 'Extend all fingers straight',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'C': {
    name: 'C',
    description: 'Curve fingers like a C',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.7
  },
  
  'D': {
    name: 'D',
    description: 'Point index finger up',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'E': {
    name: 'E',
    description: 'Touch thumb to fingertips',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.7
  },
  
  'F': {
    name: 'F',
    description: 'Touch thumb to index finger',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.7
  },
  
  'G': {
    name: 'G',
    description: 'Point index finger sideways',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'H': {
    name: 'H',
    description: 'Extend index and middle fingers',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'I': {
    name: 'I',
    description: 'Extend pinky finger',
    handPose: {
      thumb: 'tucked',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'L': {
    name: 'L',
    description: 'Extend index finger and thumb',
    handPose: {
      thumb: 'extended',
      index: 'extended',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'O': {
    name: 'O',
    description: 'Make circle with thumb and index',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.7
  },
  
  'V': {
    name: 'V',
    description: 'Extend index and middle fingers in V',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'W': {
    name: 'W',
    description: 'Extend index, middle, and ring fingers',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  'Y': {
    name: 'Y',
    description: 'Extend thumb and pinky',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  // Numbers 0-9
  '0': {
    name: '0',
    description: 'Make circle with thumb and index',
    handPose: {
      thumb: 'extended',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.7
  },
  
  '1': {
    name: '1',
    description: 'Extend index finger',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  '2': {
    name: '2',
    description: 'Extend index and middle fingers',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  '3': {
    name: '3',
    description: 'Extend index, middle, and ring fingers',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'bent'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  '4': {
    name: '4',
    description: 'Extend all fingers except thumb',
    handPose: {
      thumb: 'tucked',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  '5': {
    name: '5',
    description: 'Extend all fingers',
    handPose: {
      thumb: 'extended',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { type: 'none' },
    tolerance: 0.8
  },
  
  // Common words
  'Hello': {
    name: 'Hello',
    description: 'Wave hand',
    handPose: {
      thumb: 'extended',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { 
      type: 'wave', 
      direction: 'left', 
      speed: 'medium' 
    },
    tolerance: 0.6
  },
  
  'Goodbye': {
    name: 'Goodbye',
    description: 'Wave hand',
    handPose: {
      thumb: 'extended',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { 
      type: 'wave', 
      direction: 'left', 
      speed: 'medium' 
    },
    tolerance: 0.6
  },
  
  'Yes': {
    name: 'Yes',
    description: 'Nod fist up and down',
    handPose: {
      thumb: 'tucked',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { 
      type: 'nod', 
      direction: 'up', 
      speed: 'medium' 
    },
    tolerance: 0.6
  },
  
  'No': {
    name: 'No',
    description: 'Shake fist side to side',
    handPose: {
      thumb: 'tucked',
      index: 'bent',
      middle: 'bent',
      ring: 'bent',
      pinky: 'bent'
    },
    movement: { 
      type: 'shake', 
      direction: 'left', 
      speed: 'medium' 
    },
    tolerance: 0.6
  },
  
  'Help': {
    name: 'Help',
    description: 'Raise hand',
    handPose: {
      thumb: 'extended',
      index: 'extended',
      middle: 'extended',
      ring: 'extended',
      pinky: 'extended'
    },
    movement: { 
      type: 'point', 
      direction: 'up', 
      speed: 'slow' 
    },
    tolerance: 0.7
  }
};

// Helper function to get gesture definition
export function getGestureDefinition(gestureName: string): GestureDefinition | null {
  return GESTURE_LIBRARY[gestureName] || null;
}

// Helper function to check if a gesture matches the expected pose
export function checkGestureMatch(
  detectedLandmarks: any[], 
  expectedGesture: GestureDefinition
): { isMatch: boolean; confidence: number; details: string } {
  if (!detectedLandmarks || detectedLandmarks.length === 0) {
    return { isMatch: false, confidence: 0, details: 'No hand detected' };
  }

  const landmarks = detectedLandmarks[0];
  const tolerance = expectedGesture.tolerance;
  
  // Calculate finger positions and angles
  const fingerPositions = calculateFingerPositions(landmarks);
  
  // Check each finger against expected pose
  let matchScore = 0;
  let totalChecks = 0;
  const details: string[] = [];

  // Check thumb
  const thumbMatch = checkFingerPosition(fingerPositions.thumb, expectedGesture.handPose.thumb);
  matchScore += thumbMatch.score;
  totalChecks += 1;
  details.push(`Thumb: ${thumbMatch.details}`);

  // Check index finger
  const indexMatch = checkFingerPosition(fingerPositions.index, expectedGesture.handPose.index);
  matchScore += indexMatch.score;
  totalChecks += 1;
  details.push(`Index: ${indexMatch.details}`);

  // Check middle finger
  const middleMatch = checkFingerPosition(fingerPositions.middle, expectedGesture.handPose.middle);
  matchScore += middleMatch.score;
  totalChecks += 1;
  details.push(`Middle: ${middleMatch.details}`);

  // Check ring finger
  const ringMatch = checkFingerPosition(fingerPositions.ring, expectedGesture.handPose.ring);
  matchScore += ringMatch.score;
  totalChecks += 1;
  details.push(`Ring: ${ringMatch.details}`);

  // Check pinky
  const pinkyMatch = checkFingerPosition(fingerPositions.pinky, expectedGesture.handPose.pinky);
  matchScore += pinkyMatch.score;
  totalChecks += 1;
  details.push(`Pinky: ${pinkyMatch.details}`);

  const confidence = matchScore / totalChecks;
  const isMatch = confidence >= tolerance;

  return {
    isMatch,
    confidence,
    details: details.join(', ')
  };
}

// Helper function to calculate finger positions from landmarks
function calculateFingerPositions(landmarks: any[]) {
  // MediaPipe hand landmarks indices
  const THUMB_TIP = 4;
  const THUMB_IP = 3;
  const THUMB_MCP = 2;
  
  const INDEX_TIP = 8;
  const INDEX_PIP = 6;
  const INDEX_MCP = 5;
  
  const MIDDLE_TIP = 12;
  const MIDDLE_PIP = 10;
  const MIDDLE_MCP = 9;
  
  const RING_TIP = 16;
  const RING_PIP = 14;
  const RING_MCP = 13;
  
  const PINKY_TIP = 20;
  const PINKY_PIP = 18;
  const PINKY_MCP = 17;

  return {
    thumb: {
      tip: landmarks[THUMB_TIP],
      ip: landmarks[THUMB_IP],
      mcp: landmarks[THUMB_MCP]
    },
    index: {
      tip: landmarks[INDEX_TIP],
      pip: landmarks[INDEX_PIP],
      mcp: landmarks[INDEX_MCP]
    },
    middle: {
      tip: landmarks[MIDDLE_TIP],
      pip: landmarks[MIDDLE_PIP],
      mcp: landmarks[MIDDLE_MCP]
    },
    ring: {
      tip: landmarks[RING_TIP],
      pip: landmarks[RING_PIP],
      mcp: landmarks[RING_MCP]
    },
    pinky: {
      tip: landmarks[PINKY_TIP],
      pip: landmarks[PINKY_PIP],
      mcp: landmarks[PINKY_MCP]
    }
  };
}

// Helper function to check if a finger position matches expected pose
function checkFingerPosition(
  finger: any, 
  expectedPose: 'extended' | 'bent' | 'tucked'
): { score: number; details: string } {
  if (!finger.tip || !finger.pip || !finger.mcp) {
    return { score: 0, details: 'Missing landmarks' };
  }

  // Calculate finger angle (simplified)
  const tipToPip = Math.sqrt(
    Math.pow(finger.tip.x - finger.pip.x, 2) + 
    Math.pow(finger.tip.y - finger.pip.y, 2)
  );
  
  const pipToMcp = Math.sqrt(
    Math.pow(finger.pip.x - finger.mcp.x, 2) + 
    Math.pow(finger.pip.y - finger.mcp.y, 2)
  );

  const angle = Math.atan2(finger.tip.y - finger.pip.y, finger.tip.x - finger.pip.x);
  const normalizedAngle = Math.abs(angle);

  let score = 0;
  let details = '';

  switch (expectedPose) {
    case 'extended':
      // Finger should be straight (high angle, tip far from base)
      if (normalizedAngle > 1.0 && tipToPip > pipToMcp * 0.8) {
        score = 1.0;
        details = 'Extended ✓';
      } else {
        score = 0.3;
        details = 'Not extended';
      }
      break;
      
    case 'bent':
      // Finger should be bent (medium angle)
      if (normalizedAngle > 0.3 && normalizedAngle < 1.0) {
        score = 1.0;
        details = 'Bent ✓';
      } else {
        score = 0.5;
        details = 'Not bent';
      }
      break;
      
    case 'tucked':
      // Finger should be tucked (low angle, tip close to base)
      if (normalizedAngle < 0.5 && tipToPip < pipToMcp * 0.6) {
        score = 1.0;
        details = 'Tucked ✓';
      } else {
        score = 0.2;
        details = 'Not tucked';
      }
      break;
  }

  return { score, details };
}
