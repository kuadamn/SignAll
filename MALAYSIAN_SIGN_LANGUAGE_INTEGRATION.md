# Malaysian Sign Language Dataset Integration

This document explains how to integrate the Malaysian Sign Language dataset from Kaggle into your existing gesture detection system.

## Overview

The Malaysian Sign Language dataset integration provides:
- Automatic import of authentic Malaysian Sign Language gestures
- Conversion from image format to hand landmark data
- Integration as default gestures for all users
- Admin interface for managing the dataset
- Statistics and monitoring capabilities

## Files Added/Modified

### New Files Created:
1. `src/lib/malaysianSignLanguageDataset.ts` - Core dataset handling
2. `src/components/MalaysianSignLanguageImporter.tsx` - Admin interface
3. `src/lib/defaultGestures.ts` - Default gesture initialization system

### Modified Files:
1. `src/components/AdminPanel.tsx` - Added Malaysian dataset import button
2. `src/app/page.tsx` - Added Malaysian importer route and auto-initialization

## How It Works

### 1. Dataset Structure
The system expects the Malaysian Sign Language dataset to be organized as:
```
/public/datasets/malaysian-sign-language/
├── letters/
│   ├── A/
│   │   ├── A_001.jpg
│   │   ├── A_002.jpg
│   │   └── ...
│   ├── B/
│   └── ...
├── numbers/
│   ├── 0/
│   ├── 1/
│   └── ...
└── words/
    ├── HELLO/
    ├── THANK_YOU/
    └── ...
```

### 2. Data Conversion Process
1. **Image Loading**: Load images from the dataset directory
2. **Landmark Extraction**: Use MediaPipe to extract hand landmarks from images
3. **Format Conversion**: Convert to our `GestureData` format
4. **Storage**: Save as default gestures in localStorage

### 3. Integration Points
- **Auto-initialization**: Gestures are automatically imported when the app starts
- **Admin Interface**: Admins can manually import/re-import the dataset
- **Gesture Database**: Integrated with existing gesture detection system
- **Level Assignment**: Gestures are assigned to appropriate learning levels

## Usage Instructions

### For Administrators:

1. **Access Admin Panel**:
   - Log in as an admin user
   - Navigate to Admin Panel from the main menu

2. **Import Malaysian Dataset**:
   - Click "Import Malaysian Sign Language Dataset" button
   - The system will automatically process and import the gestures
   - View import statistics and manage imported gestures

3. **Monitor Gestures**:
   - View total imported gestures
   - Check breakdown by letters, words, and numbers
   - Re-import or clear gestures as needed

### For Developers:

1. **Manual Import**:
   ```typescript
   import { importMalaysianSignLanguageAsDefault } from '@/lib/malaysianSignLanguageDataset';
   
   const gestures = await importMalaysianSignLanguageAsDefault();
   console.log('Imported gestures:', gestures.length);
   ```

2. **Check Import Status**:
   ```typescript
   import { checkMalaysianGesturesImported } from '@/lib/malaysianSignLanguageDataset';
   
   const isImported = checkMalaysianGesturesImported();
   console.log('Malaysian gestures imported:', isImported);
   ```

3. **Get Statistics**:
   ```typescript
   import { getMalaysianGestureStats } from '@/lib/malaysianSignLanguageDataset';
   
   const stats = getMalaysianGestureStats();
   console.log('Malaysian gesture stats:', stats);
   ```

## Configuration

### Dataset Configuration
Edit `MALAYSIAN_SIGN_LANGUAGE_CONFIG` in `malaysianSignLanguageDataset.ts`:

```typescript
export const MALAYSIAN_SIGN_LANGUAGE_CONFIG: DatasetConfig = {
  datasetPath: '/public/datasets/malaysian-sign-language',
  imageExtensions: ['.jpg', '.jpeg', '.png', '.bmp'],
  labelMapping: {
    // Customize label mappings here
    'A': 'A',
    'B': 'B',
    // ... more mappings
  },
  defaultLevel: 1,
  adminUserId: 'mgpx62pw8ssg8l02c7w'
};
```

### Label Mapping
The system maps Malaysian Sign Language labels to your system's format:
- Letters: A-Z → A-Z
- Numbers: 0-9 → 0-9
- Words: HELLO → Hello, THANK_YOU → Thank You, etc.

## Real Implementation Notes

### Current Implementation
The current implementation uses placeholder data for demonstration. To use real data:

1. **Download the Kaggle Dataset**:
   - Visit: https://www.kaggle.com/code/candyngyy/malaysian-sign-language-classification
   - Download the dataset files
   - Extract to `/public/datasets/malaysian-sign-language/`

2. **Update Data Loading**:
   - Modify `loadMalaysianSignLanguageDataset()` to scan actual files
   - Implement real image processing with MediaPipe
   - Extract actual hand landmarks from images

3. **Image Processing Pipeline**:
   ```typescript
   // Example implementation
   async function processImageToLandmarks(imagePath: string): Promise<GestureLandmark[][]> {
     // 1. Load image
     const image = await loadImage(imagePath);
     
     // 2. Process with MediaPipe
     const results = await handLandmarker.detect(image);
     
     // 3. Extract landmarks
     const landmarks = results.landmarks.map(hand => 
       hand.map(landmark => ({
         x: landmark.x,
         y: landmark.y,
         z: landmark.z
       }))
     );
     
     return landmarks;
   }
   ```

## Benefits

1. **Authentic Data**: Uses real Malaysian Sign Language gestures
2. **Automatic Integration**: No manual setup required
3. **Scalable**: Easy to add more datasets
4. **Admin Control**: Full management interface
5. **Statistics**: Comprehensive monitoring and analytics
6. **Default Gestures**: Available to all users immediately

## Troubleshooting

### Common Issues:

1. **Dataset Not Found**:
   - Ensure dataset is in correct directory
   - Check file permissions
   - Verify image formats are supported

2. **Import Fails**:
   - Check browser console for errors
   - Verify admin permissions
   - Ensure localStorage is available

3. **Gestures Not Detected**:
   - Check if gestures are properly imported
   - Verify landmark data format
   - Test with sample gestures

### Debug Commands:
```javascript
// Check if Malaysian gestures are imported
console.log('Malaysian gestures imported:', checkMalaysianGesturesImported());

// Get gesture statistics
console.log('Gesture stats:', getMalaysianGestureStats());

// View all gestures in localStorage
console.log('All gestures:', JSON.parse(localStorage.getItem('SignAll-gestures')));
```

## Future Enhancements

1. **Real Image Processing**: Implement actual MediaPipe integration
2. **Batch Processing**: Process multiple images simultaneously
3. **Quality Control**: Add gesture validation and filtering
4. **Multiple Datasets**: Support for other sign language datasets
5. **Cloud Storage**: Store gestures in cloud database
6. **Advanced Analytics**: Detailed performance metrics

## Support

For issues or questions regarding the Malaysian Sign Language integration:
1. Check the browser console for error messages
2. Verify dataset format and location
3. Test with sample data first
4. Contact the development team for assistance

