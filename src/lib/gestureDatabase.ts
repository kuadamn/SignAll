// MySQL-based gesture database for storing custom gestures created by admins
import { executeQuery, executeSingleQuery, initializeDatabase } from './database';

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

// Initialize database on module load
let dbInitialized = false;
async function ensureDatabaseInitialized() {
  if (!dbInitialized) {
    try {
      await initializeDatabase();
      dbInitialized = true;
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }
}

// Generate unique ID
function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

// Save gesture to database
export async function saveGesture(gesture: Omit<GestureData, 'id' | 'createdAt'>): Promise<GestureData> {
  try {
    await ensureDatabaseInitialized();

    const gestureId = generateId();
    const landmarksJson = JSON.stringify(gesture.landmarks);
    
    console.log('=== SAVING GESTURE TO MYSQL DATABASE ===');
    console.log('Gesture letter:', gesture.letter);
    console.log('Gesture ID:', gestureId);
    console.log('Landmarks length:', gesture.landmarks.length);
    console.log('Created by:', gesture.createdBy);
    
    await executeSingleQuery(
      `INSERT INTO gestures (id, user_id, level, letter, word, description, landmarks, hand, is_active, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        gestureId,
        gesture.createdBy,
        gesture.level,
        gesture.letter,
        gesture.word || '',
        gesture.description || '',
        landmarksJson,
        gesture.hand || 'right',
        gesture.isActive !== false
      ]
    );

    const newGesture: GestureData = {
      ...gesture,
      id: gestureId,
      createdAt: new Date()
    };
    
    console.log('Gesture saved successfully to MySQL');
    console.log('=== END SAVE ===');
    
    return newGesture;
  } catch (error) {
    console.error('Failed to save gesture to database:', error);
    throw error;
  }
}

// Get all gestures for a specific level
export async function getGesturesByLevel(level: number): Promise<GestureData[]> {
  try {
    await ensureDatabaseInitialized();

    console.log('=== LOADING GESTURES FOR LEVEL FROM MYSQL ===');
    console.log('Level:', level);
    
    const result = await executeQuery(
      'SELECT id, created_by, level, letter, word, description, landmarks, hand, is_active, created_at FROM gestures WHERE level = ? AND is_active = TRUE ORDER BY created_at ASC',
      [level]
    );
    
    const gestures = result.map((row: any) => ({
      id: row.id,
      level: row.level,
      letter: row.letter,
      word: row.word || '',
      description: row.description || '',
      landmarks: JSON.parse(row.landmarks),
      createdAt: new Date(row.created_at),
      createdBy: row.created_by,
      isActive: row.is_active,
      hand: row.hand || 'right'
    }));
    
    console.log('Gestures found for level', level, ':', gestures.length);
    console.log('Gesture details:', gestures.map(g => ({
      id: g.id,
      letter: g.letter,
      landmarksLength: g.landmarks.length,
      createdBy: g.createdBy
    })));
    console.log('=== END LOAD ===');
    
    return gestures;
  } catch (error) {
    console.error('Failed to load gestures from database:', error);
    return [];
  }
}

// Get gesture by ID
export async function getGestureById(id: string): Promise<GestureData | null> {
  try {
    await ensureDatabaseInitialized();

    const result = await executeQuery(
      'SELECT id, user_id, level, letter, word, description, landmarks, hand, is_active, created_at, updated_at FROM gestures WHERE id = ? AND is_active = TRUE',
      [id]
    );
    
    if (result.length === 0) {
      return null;
    }

    const row = result[0];
    return {
      id: row.id,
      level: row.level,
      letter: row.letter,
      word: row.word || '',
      description: row.description || '',
      landmarks: JSON.parse(row.landmarks),
      createdAt: new Date(row.created_at),
      createdBy: row.created_by,
      isActive: row.is_active,
      hand: row.hand || 'right'
    };
  } catch (error) {
    console.error('Failed to get gesture by ID:', error);
    return null;
  }
}

// Update gesture
export async function updateGesture(id: string, updates: Partial<GestureData>): Promise<GestureData | null> {
  try {
    await ensureDatabaseInitialized();

    console.log('=== UPDATING GESTURE IN MYSQL DATABASE ===');
    console.log('Gesture ID to update:', id);
    console.log('Updates:', updates);
    
    // Build update query
    const updateFields = [];
    const updateValues = [];

    if (updates.letter !== undefined) {
      updateFields.push('letter = ?');
      updateValues.push(updates.letter);
    }

    if (updates.word !== undefined) {
      updateFields.push('word = ?');
      updateValues.push(updates.word);
    }

    if (updates.description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(updates.description);
    }

    if (updates.landmarks !== undefined) {
      updateFields.push('landmarks = ?');
      updateValues.push(JSON.stringify(updates.landmarks));
    }

    if (updates.hand !== undefined) {
      updateFields.push('hand = ?');
      updateValues.push(updates.hand);
    }

    if (updates.isActive !== undefined) {
      updateFields.push('is_active = ?');
      updateValues.push(updates.isActive);
    }

    if (updateFields.length === 0) {
      console.log('No valid fields to update');
      return await getGestureById(id);
    }

    updateFields.push('updated_at = NOW()');
    updateValues.push(id);

    await executeSingleQuery(
      `UPDATE gestures SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    console.log('Gesture updated successfully in MySQL');
    console.log('=== END UPDATE ===');
    
    return await getGestureById(id);
  } catch (error) {
    console.error('Failed to update gesture:', error);
    return null;
  }
}

// Delete gesture (soft delete)
export async function deleteGesture(id: string): Promise<boolean> {
  try {
    await ensureDatabaseInitialized();

    const result = await executeSingleQuery(
      'UPDATE gestures SET is_active = FALSE, updated_at = NOW() WHERE id = ?',
      [id]
    );

    return result.affectedRows > 0;
  } catch (error) {
    console.error('Failed to delete gesture:', error);
    return false;
  }
}

// Get all gestures (for admin management)
export async function getAllGestures(): Promise<GestureData[]> {
  try {
    await ensureDatabaseInitialized();

    const result = await executeQuery(
      'SELECT id, user_id, level, letter, word, description, landmarks, hand, is_active, created_at, updated_at FROM gestures WHERE is_active = TRUE ORDER BY level ASC, created_at ASC'
    );
    
    return result.map((row: any) => ({
      id: row.id,
      level: row.level,
      letter: row.letter,
      word: row.word || '',
      description: row.description || '',
      landmarks: JSON.parse(row.landmarks),
      createdAt: new Date(row.created_at),
      createdBy: row.created_by,
      isActive: row.is_active,
      hand: row.hand || 'right'
    }));
  } catch (error) {
    console.error('Failed to get all gestures:', error);
    return [];
  }
}

// Clear all gestures (for testing)
export async function clearAllGestures(): Promise<void> {
  try {
    await ensureDatabaseInitialized();
    await executeSingleQuery('UPDATE gestures SET is_active = FALSE');
    console.log('All gestures cleared (soft deleted)');
  } catch (error) {
    console.error('Failed to clear gestures:', error);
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
  const sampleSize = Math.min(5, landmarks2.length);
  const sampledFrames = landmarks2.slice(0, sampleSize);
  console.log('Sampling', sampleSize, 'frames from stored landmarks');
  
  let bestSimilarity = 0;
  
  for (const currentHand of landmarks1) {
    console.log('Current hand landmarks:', currentHand.length);
        console.log('Current hand sample:', currentHand.slice(0, 3));
        const currentXRange = [Math.min(...currentHand.map(l => l.x)), Math.max(...currentHand.map(l => l.x))];
        const currentYRange = [Math.min(...currentHand.map(l => l.y)), Math.max(...currentHand.map(l => l.y))];
        const currentZRange = [Math.min(...currentHand.map(l => l.z)), Math.max(...currentHand.map(l => l.z))];
        console.log('Current hand coordinate ranges:', {
          x: currentXRange,
          y: currentYRange,
          z: currentZRange
        });
        
        for (const storedFrame of sampledFrames) {
          console.log('Stored frame hands:', storedFrame.length);
          
          for (const storedHand of storedFrame) {
            console.log('Stored hand landmarks:', storedHand.length);
            console.log('Stored hand sample:', storedHand.slice(0, 3));
            const storedXRange = [Math.min(...storedHand.map(l => l.x)), Math.max(...storedHand.map(l => l.x))];
            const storedYRange = [Math.min(...storedHand.map(l => l.y)), Math.max(...storedHand.map(l => l.y))];
            const storedZRange = [Math.min(...storedHand.map(l => l.z)), Math.max(...storedHand.map(l => l.z))];
            console.log('Stored hand coordinate ranges:', {
              x: storedXRange,
              y: storedYRange,
              z: storedZRange
            });
        
        if (currentHand.length !== storedHand.length) {
          console.log('Hand landmark count mismatch:', currentHand.length, 'vs', storedHand.length);
          continue;
        }
        
        let totalDistance = 0;
        for (let i = 0; i < currentHand.length; i++) {
          const dx = currentHand[i].x - storedHand[i].x;
          const dy = currentHand[i].y - storedHand[i].y;
          const dz = currentHand[i].z - storedHand[i].z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          totalDistance += distance;
        }
        
        const averageDistance = totalDistance / currentHand.length;
        // Very lenient threshold for normalized coordinates - allow much higher distances
        const similarity = Math.max(0, 1 - averageDistance * 0.8);
        
        console.log('Distance calculation:', {
          totalDistance,
          averageDistance,
          similarity,
          currentHandCount: currentHand.length,
          storedHandCount: storedHand.length
        });
        
        bestSimilarity = Math.max(bestSimilarity, similarity);
      }
    }
  }
  
  console.log('Final similarity:', bestSimilarity);
  return bestSimilarity;
}

// Find best matching gesture
export async function findBestMatchingGesture(
  currentLandmarks: GestureLandmark[][],
  level: number,
  threshold: number = 0.3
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
