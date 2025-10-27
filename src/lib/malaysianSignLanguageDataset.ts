// Malaysian Sign Language Dataset Integration
// This module handles loading and converting the Kaggle Malaysian Sign Language dataset
// into our existing gesture detection system format

import { GestureData, GestureLandmark } from './gestureDatabase-client';

export interface MalaysianSignLanguageData {
  imagePath: string;
  label: string;
  category: string;
  metadata?: {
    source: string;
    originalFormat: string;
    confidence?: number;
  };
}

export interface DatasetConfig {
  datasetPath: string;
  imageExtensions: string[];
  labelMapping: Record<string, string>;
  defaultLevel: number;
  adminUserId: string;
}

// Default configuration for Malaysian Sign Language dataset
export const MALAYSIAN_SIGN_LANGUAGE_CONFIG: DatasetConfig = {
  datasetPath: '/public/datasets/malaysian-sign-language',
  imageExtensions: ['.jpg', '.jpeg', '.png', '.bmp'],
  labelMapping: {
    // Map Malaysian Sign Language labels to our system
    'A': 'A',
    'B': 'B', 
    'C': 'C',
    'D': 'D',
    'E': 'E',
    'F': 'F',
    'G': 'G',
    'H': 'H',
    'I': 'I',
    'J': 'J',
    'K': 'K',
    'L': 'L',
    'M': 'M',
    'N': 'N',
    'O': 'O',
    'P': 'P',
    'Q': 'Q',
    'R': 'R',
    'S': 'S',
    'T': 'T',
    'U': 'U',
    'V': 'V',
    'W': 'W',
    'X': 'X',
    'Y': 'Y',
    'Z': 'Z',
    // Numbers
    '0': '0',
    '1': '1',
    '2': '2',
    '3': '3',
    '4': '4',
    '5': '5',
    '6': '6',
    '7': '7',
    '8': '8',
    '9': '9',
    // Common words in Malaysian Sign Language
    'HELLO': 'Hello',
    'GOODBYE': 'Goodbye',
    'THANK_YOU': 'Thank You',
    'YES': 'Yes',
    'NO': 'No',
    'HELP': 'Help',
    'WATER': 'Water',
    'FOOD': 'Food',
    'HOME': 'Home',
    'FAMILY': 'Family'
  },
  defaultLevel: 1,
  adminUserId: 'mgpx62pw8ssg8l02c7w' // Admin user ID for default gestures
};

// Simulated dataset entries - in a real implementation, this would load from actual files
export const MALAYSIAN_SIGN_LANGUAGE_SAMPLE_DATA: MalaysianSignLanguageData[] = [
  {
    imagePath: '/datasets/malaysian-sign-language/letters/A/A_001.jpg',
    label: 'A',
    category: 'letter',
    metadata: {
      source: 'Malaysian Sign Language Dataset',
      originalFormat: 'image',
      confidence: 0.95
    }
  },
  {
    imagePath: '/datasets/malaysian-sign-language/letters/B/B_001.jpg',
    label: 'B',
    category: 'letter',
    metadata: {
      source: 'Malaysian Sign Language Dataset',
      originalFormat: 'image',
      confidence: 0.95
    }
  },
  {
    imagePath: '/datasets/malaysian-sign-language/letters/C/C_001.jpg',
    label: 'C',
    category: 'letter',
    metadata: {
      source: 'Malaysian Sign Language Dataset',
      originalFormat: 'image',
      confidence: 0.95
    }
  },
  {
    imagePath: '/datasets/malaysian-sign-language/words/HELLO/hello_001.jpg',
    label: 'HELLO',
    category: 'word',
    metadata: {
      source: 'Malaysian Sign Language Dataset',
      originalFormat: 'image',
      confidence: 0.90
    }
  },
  {
    imagePath: '/datasets/malaysian-sign-language/words/THANK_YOU/thank_you_001.jpg',
    label: 'THANK_YOU',
    category: 'word',
    metadata: {
      source: 'Malaysian Sign Language Dataset',
      originalFormat: 'image',
      confidence: 0.90
    }
  }
];

/**
 * Load Malaysian Sign Language dataset from file system
 * In a real implementation, this would scan the dataset directory
 */
export async function loadMalaysianSignLanguageDataset(
  config: DatasetConfig = MALAYSIAN_SIGN_LANGUAGE_CONFIG
): Promise<MalaysianSignLanguageData[]> {
  console.log('Loading Malaysian Sign Language dataset...');
  console.log('Dataset path:', config.datasetPath);
  
  // In a real implementation, this would:
  // 1. Scan the dataset directory
  // 2. Load image files and their corresponding labels
  // 3. Parse metadata files if available
  // 4. Return the structured data
  
  // For now, return sample data
  console.log('Loaded', MALAYSIAN_SIGN_LANGUAGE_SAMPLE_DATA.length, 'Malaysian Sign Language entries');
  return MALAYSIAN_SIGN_LANGUAGE_SAMPLE_DATA;
}

/**
 * Convert Malaysian Sign Language data to our GestureData format
 * This is a placeholder - in reality, you'd need to process images to extract landmarks
 */
export function convertToGestureData(
  malaysianData: MalaysianSignLanguageData,
  config: DatasetConfig = MALAYSIAN_SIGN_LANGUAGE_CONFIG
): Omit<GestureData, 'id' | 'createdAt'> {
  const mappedLabel = config.labelMapping[malaysianData.label] || malaysianData.label;
  
  // Generate placeholder landmarks - in reality, these would be extracted from the image
  const placeholderLandmarks = generatePlaceholderLandmarks(malaysianData.label);
  
  return {
    level: config.defaultLevel,
    letter: mappedLabel,
    word: malaysianData.category === 'word' ? mappedLabel : '',
    description: `Malaysian Sign Language: ${malaysianData.label}`,
    landmarks: placeholderLandmarks,
    createdBy: config.adminUserId,
    isActive: true,
    hand: 'right' // Default to right hand, could be determined from image analysis
  };
}

/**
 * Generate placeholder landmarks for demonstration
 * In a real implementation, these would be extracted from actual images using MediaPipe
 */
function generatePlaceholderLandmarks(label: string): GestureLandmark[][][] {
  // This is a simplified placeholder - real implementation would use MediaPipe
  // to extract actual hand landmarks from the images
  
  const baseLandmarks: GestureLandmark[] = Array.from({ length: 21 }, (_, i) => ({
    x: 0.5 + Math.sin(i * 0.3) * 0.1,
    y: 0.5 + Math.cos(i * 0.3) * 0.1,
    z: 0.0
  }));
  
  // Modify landmarks based on the specific sign
  const modifiedLandmarks = modifyLandmarksForSign(baseLandmarks, label);
  
  // Return as a single frame with one hand
  return [[modifiedLandmarks]];
}

/**
 * Modify landmarks based on the specific sign
 * This is a simplified approach - real implementation would use actual gesture recognition
 */
function modifyLandmarksForSign(landmarks: GestureLandmark[], label: string): GestureLandmark[] {
  const modified = [...landmarks];
  
  // Apply different modifications based on the sign
  switch (label.toUpperCase()) {
    case 'A':
      // Fist with thumb tucked
      modified[4] = { x: 0.4, y: 0.4, z: 0.0 }; // Thumb tip tucked
      break;
    case 'B':
      // All fingers extended
      modified[8] = { x: 0.6, y: 0.3, z: 0.0 }; // Index tip extended
      modified[12] = { x: 0.6, y: 0.4, z: 0.0 }; // Middle tip extended
      modified[16] = { x: 0.6, y: 0.5, z: 0.0 }; // Ring tip extended
      modified[20] = { x: 0.6, y: 0.6, z: 0.0 }; // Pinky tip extended
      break;
    case 'C':
      // Curved fingers like C
      modified[8] = { x: 0.55, y: 0.35, z: 0.0 }; // Index tip curved
      modified[12] = { x: 0.55, y: 0.45, z: 0.0 }; // Middle tip curved
      modified[16] = { x: 0.55, y: 0.55, z: 0.0 }; // Ring tip curved
      modified[20] = { x: 0.55, y: 0.65, z: 0.0 }; // Pinky tip curved
      break;
    case 'HELLO':
      // Wave gesture
      modified[8] = { x: 0.7, y: 0.3, z: 0.0 }; // Index tip for wave
      modified[12] = { x: 0.7, y: 0.4, z: 0.0 }; // Middle tip for wave
      modified[16] = { x: 0.7, y: 0.5, z: 0.0 }; // Ring tip for wave
      modified[20] = { x: 0.7, y: 0.6, z: 0.0 }; // Pinky tip for wave
      break;
    default:
      // Keep original landmarks for unknown signs
      break;
  }
  
  return modified;
}

/**
 * Batch convert Malaysian Sign Language dataset to GestureData format
 */
export async function convertMalaysianDatasetToGestures(
  config: DatasetConfig = MALAYSIAN_SIGN_LANGUAGE_CONFIG
): Promise<Omit<GestureData, 'id' | 'createdAt'>[]> {
  console.log('Converting Malaysian Sign Language dataset to gesture format...');
  
  const malaysianData = await loadMalaysianSignLanguageDataset(config);
  const gestureData = malaysianData.map(data => convertToGestureData(data, config));
  
  console.log('Converted', gestureData.length, 'Malaysian Sign Language entries to gesture format');
  return gestureData;
}

/**
 * Import Malaysian Sign Language gestures as default gestures
 */
export async function importMalaysianSignLanguageAsDefault(
  config: DatasetConfig = MALAYSIAN_SIGN_LANGUAGE_CONFIG
): Promise<GestureData[]> {
  console.log('Importing Malaysian Sign Language as default gestures...');
  
  const gestureData = await convertMalaysianDatasetToGestures(config);
  const { saveGesture } = await import('./gestureDatabase-client');
  
  const savedGestures: GestureData[] = [];
  
  for (const gesture of gestureData) {
    try {
      const savedGesture = saveGesture(gesture);
      savedGestures.push(savedGesture);
      console.log('Imported Malaysian Sign Language gesture:', savedGesture.letter);
    } catch (error) {
      console.error('Failed to import gesture:', gesture.letter, error);
    }
  }
  
  console.log('Successfully imported', savedGestures.length, 'Malaysian Sign Language gestures');
  return savedGestures;
}

/**
 * Check if Malaysian Sign Language gestures are already imported
 */
export function checkMalaysianGesturesImported(): boolean {
  try {
    const stored = localStorage.getItem('SignAll-gestures');
    if (stored) {
      const gestures = JSON.parse(stored);
      return gestures.some((gesture: any) => 
        gesture.description?.includes('Malaysian Sign Language') ||
        gesture.createdBy === MALAYSIAN_SIGN_LANGUAGE_CONFIG.adminUserId
      );
    }
  } catch (error) {
    console.error('Error checking Malaysian gestures:', error);
  }
  return false;
}

/**
 * Get Malaysian Sign Language gesture statistics
 */
export function getMalaysianGestureStats(): {
  totalGestures: number;
  letters: number;
  words: number;
  numbers: number;
} {
  try {
    const stored = localStorage.getItem('SignAll-gestures');
    if (stored) {
      const gestures = JSON.parse(stored);
      const malaysianGestures = gestures.filter((gesture: any) => 
        gesture.description?.includes('Malaysian Sign Language')
      );
      
      return {
        totalGestures: malaysianGestures.length,
        letters: malaysianGestures.filter((g: any) => g.letter && g.letter.length === 1 && /[A-Z]/.test(g.letter)).length,
        words: malaysianGestures.filter((g: any) => g.word && g.word.length > 1).length,
        numbers: malaysianGestures.filter((g: any) => g.letter && /[0-9]/.test(g.letter)).length
      };
    }
  } catch (error) {
    console.error('Error getting Malaysian gesture stats:', error);
  }
  
  return { totalGestures: 0, letters: 0, words: 0, numbers: 0 };
}
