// Client-side gesture database service that uses API routes
// This replaces the direct MySQL imports in client components

export interface GestureLandmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureData {
  id: string;
  level: number;
  letter: string;
  word: string;
  description: string;
  landmarks: GestureLandmark[][][]; // Array of frames, each frame is array of hands, each hand is array of landmarks
  createdAt: Date;
  createdBy: string; // Admin user ID
  isActive: boolean;
  hand: string; // 'left', 'right', 'both'
}

// Get all gestures for a specific level
export async function getGesturesByLevel(level: number): Promise<GestureData[]> {
  try {
    const response = await fetch(`/api/gestures?level=${level}`);
    const result = await response.json();
    return result.success ? result.gestures : [];
  } catch (error) {
    console.error('Failed to load gestures:', error);
    return [];
  }
}

// Get gesture by ID
export async function getGestureById(id: string): Promise<GestureData | null> {
  try {
    const response = await fetch(`/api/gestures/${id}`);
    const result = await response.json();
    return result.success ? result.gesture : null;
  } catch (error) {
    console.error('Failed to get gesture:', error);
    return null;
  }
}

// Save gesture to database
export async function saveGesture(gesture: Omit<GestureData, 'id' | 'createdAt'>): Promise<GestureData | null> {
  try {
    const response = await fetch('/api/gestures', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(gesture),
    });

    const result = await response.json();
    return result.success ? result.gesture : null;
  } catch (error) {
    console.error('Failed to save gesture:', error);
    return null;
  }
}

// Update gesture
export async function updateGesture(id: string, updates: Partial<GestureData>): Promise<GestureData | null> {
  try {
    const response = await fetch(`/api/gestures/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    const result = await response.json();
    return result.success ? result.gesture : null;
  } catch (error) {
    console.error('Failed to update gesture:', error);
    return null;
  }
}

// Delete gesture (soft delete)
export async function deleteGesture(id: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/gestures/${id}`, {
      method: 'DELETE',
    });

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Failed to delete gesture:', error);
    return false;
  }
}

// Get all gestures (for admin management)
export async function getAllGestures(): Promise<GestureData[]> {
  try {
    const response = await fetch('/api/gestures?all=true');
    const result = await response.json();
    return result.success ? result.gestures : [];
  } catch (error) {
    console.error('Failed to get all gestures:', error);
    return [];
  }
}

// Calculate similarity between two gesture landmark sets
export function calculateGestureSimilarity(
  landmarks1: GestureLandmark[][],
  landmarks2: GestureLandmark[][][]
): number {
  console.log('=== CALCULATING GESTURE SIMILARITY ===');
  console.log('Current landmarks (landmarks1):', landmarks1.length, 'hands');
  console.log('Stored landmarks (landmarks2):', landmarks2.length, 'frames');
  
  if (landmarks1.length === 0 || landmarks2.length === 0) {
    console.log('Empty landmarks - returning 0');
    return 0;
  }
  
  // Sample a few frames from stored landmarks for comparison
  const sampleSize = Math.min(3, landmarks2.length);
  const sampledFrames = landmarks2.slice(0, sampleSize);
  
  let bestSimilarity = 0;
  
  for (const currentHand of landmarks1) {
    if (currentHand.length !== 21) {
      console.log('Skipping hand with incorrect landmark count:', currentHand.length);
      continue;
    }
    
    // Normalize current hand to wrist position (landmark 0)
    const normalizedCurrentHand = normalizeHandToWrist(currentHand);
    
    for (const storedFrame of sampledFrames) {
      for (const storedHand of storedFrame) {
        if (storedHand.length !== 21) {
          console.log('Skipping stored hand with incorrect landmark count:', storedHand.length);
          continue;
        }
        
        // Normalize stored hand to wrist position
        const normalizedStoredHand = normalizeHandToWrist(storedHand);
        
        // Calculate pose similarity based on relative landmark positions
        const similarity = calculatePoseSimilarity(normalizedCurrentHand, normalizedStoredHand);
        
        console.log('Pose similarity calculation:', {
          similarity: similarity.toFixed(4),
          currentHandNormalized: normalizedCurrentHand.slice(0, 3),
          storedHandNormalized: normalizedStoredHand.slice(0, 3)
        });
        
        bestSimilarity = Math.max(bestSimilarity, similarity);
      }
    }
  }
  
  console.log('Final similarity:', bestSimilarity.toFixed(4));
  return bestSimilarity;
}

// Normalize hand landmarks relative to wrist position (landmark 0)
function normalizeHandToWrist(hand: GestureLandmark[]): GestureLandmark[] {
  if (hand.length === 0) return hand;
  
  const wrist = hand[0];
  return hand.map(landmark => ({
    x: landmark.x - wrist.x,
    y: landmark.y - wrist.y,
    z: landmark.z - wrist.z
  }));
}

// Calculate pose similarity based on relative landmark positions
function calculatePoseSimilarity(hand1: GestureLandmark[], hand2: GestureLandmark[]): number {
  if (hand1.length !== hand2.length || hand1.length === 0) {
    return 0;
  }
  
  let totalDistance = 0;
  let validLandmarks = 0;
  
  // Calculate distances between corresponding landmarks
  for (let i = 0; i < hand1.length; i++) {
    const dx = hand1[i].x - hand2[i].x;
    const dy = hand1[i].y - hand2[i].y;
    const dz = hand1[i].z - hand2[i].z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
    
    totalDistance += distance;
    validLandmarks++;
  }
  
  if (validLandmarks === 0) return 0;
  
  const averageDistance = totalDistance / validLandmarks;
  
  // Convert distance to similarity score
  // For normalized coordinates, a distance of 0.1 is quite close, 0.3 is moderate, 0.5+ is far
  // Use a sigmoid-like function for better similarity scoring
  const similarity = Math.max(0, 1 - (averageDistance / 0.2));
  
  // Apply additional weighting for critical landmarks (fingertips, joints)
  const criticalLandmarks = [4, 8, 12, 16, 20]; // Fingertips
  let criticalSimilarity = 0;
  let criticalCount = 0;
  
  for (const idx of criticalLandmarks) {
    if (idx < hand1.length && idx < hand2.length) {
      const dx = hand1[idx].x - hand2[idx].x;
      const dy = hand1[idx].y - hand2[idx].y;
      const dz = hand1[idx].z - hand2[idx].z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
      criticalSimilarity += Math.max(0, 1 - (distance / 0.15));
      criticalCount++;
    }
  }
  
  if (criticalCount > 0) {
    criticalSimilarity /= criticalCount;
    // Weight the overall similarity: 70% general pose, 30% critical landmarks
    return (similarity * 0.7) + (criticalSimilarity * 0.3);
  }
  
  return similarity;
}

// Find best matching gesture
export async function findBestMatchingGesture(
  currentLandmarks: GestureLandmark[][],
  level: number,
  threshold: number = 0.8
): Promise<{ gesture: GestureData; confidence: number } | null> {
  const levelGestures = await getGesturesByLevel(level);
  let bestMatch: GestureData | null = null;
  let bestSimilarity = 0;
  
  for (const gesture of levelGestures) {
    const similarity = calculateGestureSimilarity(currentLandmarks, gesture.landmarks);
    if (similarity > threshold && similarity > bestSimilarity) {
      bestMatch = gesture;
      bestSimilarity = similarity;
    }
  }
  
  if (bestMatch) {
    return { gesture: bestMatch, confidence: bestSimilarity };
  }
  
  return null;
}

export function findBestMatchingGestureWithGestures(
  currentLandmarks: GestureLandmark[][],
  gestures: GestureData[],
  threshold: number = 0.3
): { gesture: GestureData; confidence: number } | null {
  console.log('=== FINDING BEST MATCH WITH GESTURES ===');
  console.log('Current landmarks:', currentLandmarks.length, 'hands');
  console.log('Available gestures:', gestures.length);
  console.log('Threshold:', threshold);
  
  let bestMatch: GestureData | null = null;
  let bestSimilarity = 0;
  
  for (const gesture of gestures) {
    console.log(`Testing gesture: ${gesture.letter} (${gesture.id})`);
    console.log(`Gesture landmarks: ${gesture.landmarks.length} frames`);
    
    const similarity = calculateGestureSimilarity(currentLandmarks, gesture.landmarks);
    console.log(`Similarity for ${gesture.letter}: ${similarity}`);
    
    if (similarity > threshold && similarity > bestSimilarity) {
      bestMatch = gesture;
      bestSimilarity = similarity;
      console.log(`New best match: ${gesture.letter} with similarity ${similarity}`);
    }
  }
  
  console.log('Final best match:', bestMatch?.letter, 'confidence:', bestSimilarity);
  
  if (bestMatch) {
    return { gesture: bestMatch, confidence: bestSimilarity };
  }
  
  return null;
}
