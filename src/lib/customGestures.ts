import type { PoseFeatures } from './poseFeatures';
import { poseSimilarity, mirrorPoseFeaturesHorizontally } from './poseFeatures';

export type HandSide = 'Left' | 'Right' | 'Either';

export type CustomGestureSample = {
  createdAt: number;
  features: PoseFeatures;
};

export type CustomGesture = {
  name: string;
  hand: HandSide; // which hand this template applies to
  samples: CustomGestureSample[];
  threshold?: number; // similarity threshold to accept (0..1). Default 0.8
  createdAt: number;
};

const STORAGE_KEY = 'customGestureLibrary_v1';

export function loadCustomGestures(): CustomGesture[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CustomGesture[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomGestures(gestures: CustomGesture[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gestures));
  } catch {}
}

export function addSample(
  gestures: CustomGesture[],
  name: string,
  hand: HandSide,
  features: PoseFeatures
): CustomGesture[] {
  const trimmed = name.trim();
  if (!trimmed) return gestures;
  const next = [...gestures];
  const idx = next.findIndex(g => g.name === trimmed && g.hand === hand);
  const sample: CustomGestureSample = { createdAt: Date.now(), features };
  if (idx >= 0) {
    next[idx] = { ...next[idx], samples: [...next[idx].samples, sample] };
  } else {
    next.push({
      name: trimmed,
      hand,
      samples: [sample],
      threshold: 0.6,
      createdAt: Date.now(),
    });
  }
  return next;
}

export type MatchResult = {
  name: string;
  hand: HandSide;
  score: number; // 0..1
};

export function matchCustomGesture(
  features: PoseFeatures | null,
  hand: 'Left' | 'Right',
  library: CustomGesture[]
): MatchResult | null {
  if (!features) return null;
  let best: MatchResult | null = null;
  for (const g of library) {
    if (!(g.hand === 'Either' || g.hand === hand || (g.hand === 'Left' && hand === 'Right') || (g.hand === 'Right' && hand === 'Left'))) continue;
    const needMirror = (g.hand === 'Left' && hand === 'Right') || (g.hand === 'Right' && hand === 'Left');
    const featuresToCompare = needMirror ? mirrorPoseFeaturesHorizontally(features) : features;
    let bestForGesture = 0;
    for (const s of g.samples) {
      const sim = poseSimilarity(featuresToCompare, s.features);
      if (sim > bestForGesture) bestForGesture = sim;
    }
    if (!best || bestForGesture > best.score) {
      best = { name: g.name, hand: g.hand, score: bestForGesture };
    }
  }
  return best;
}

export function meetsThreshold(result: MatchResult | null, library: CustomGesture[]): boolean {
  if (!result) return false;
  const g = library.find(x => x.name === result.name && (x.hand === result.hand || x.hand === 'Either'));
  const t = g?.threshold ?? 0.8;
  return (result.score >= t);
}


