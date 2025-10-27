export type Landmark = { x: number; y: number; z?: number };
export type HandLandmarks = Landmark[]; // Expected 21 points (MediaPipe Hands)

export type PoseFeatures = {
  normXY: number[]; // 42 values (x,y for 21 points), wrist-centered, rotated, scale-normalized
  fingerCurl: number[]; // 5 values [thumb..pinky] in [0,1]
  fingerVerticalDir: number[]; // 5 values in [-1,1], positive means pointing up (in normalized coords)
};

function safeDiv(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

function palmScale(landmarks: HandLandmarks): number {
  const a = landmarks[5]; // index_mcp
  const b = landmarks[17]; // pinky_mcp
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const d = Math.hypot(dx, dy);
  return d || 1;
}

function palmAngle(landmarks: HandLandmarks): number {
  const wrist = landmarks[0];
  const indexMcp = landmarks[5];
  const dx = indexMcp.x - wrist.x;
  const dy = indexMcp.y - wrist.y;
  return Math.atan2(dy, dx);
}

function rotate(x: number, y: number, angle: number): { x: number; y: number } {
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

export function extractPoseFeatures(landmarks: HandLandmarks | null | undefined): PoseFeatures | null {
  if (!landmarks || landmarks.length < 21) return null;
  const wrist = landmarks[0];
  const scale = palmScale(landmarks);
  const angle = palmAngle(landmarks);

  const norm: number[] = [];
  for (const p of landmarks) {
    const rx = p.x - wrist.x;
    const ry = p.y - wrist.y;
    const r = rotate(rx, ry, angle);
    norm.push(safeDiv(r.x, scale));
    norm.push(safeDiv(r.y, scale));
  }

  const fingers = {
    thumb: [1, 2, 3, 4],
    index: [5, 6, 7, 8],
    middle: [9, 10, 11, 12],
    ring: [13, 14, 15, 16],
    pinky: [17, 18, 19, 20],
  } as const;

  function fingerCurlFor(indices: number[]): number {
    const base = landmarks[indices[0]];
    const tip = landmarks[indices[3]];
    const dTipBase = Math.hypot(tip.x - base.x, tip.y - base.y);
    let path = 0;
    for (let i = 0; i < indices.length - 1; i++) {
      const a = landmarks[indices[i]];
      const b = landmarks[indices[i + 1]];
      path += Math.hypot(a.x - b.x, a.y - b.y);
    }
    const curl = 1 - safeDiv(dTipBase, path || 1); // 0 straight, ~1 curled
    return Math.max(0, Math.min(1, curl));
  }

  function fingerVerticalFor(indices: number[]): number {
    const base = landmarks[indices[0]];
    const tip = landmarks[indices[3]];
    const wrist = landmarks[0];
    const angle = palmAngle(landmarks);
    const scale = palmScale(landmarks);
    const br = rotate(base.x - wrist.x, base.y - wrist.y, angle);
    const tr = rotate(tip.x - wrist.x, tip.y - wrist.y, angle);
    const yb = safeDiv(br.y, scale);
    const yt = safeDiv(tr.y, scale);
    let v = yb - yt; // positive when pointing up
    if (v > 1) v = 1; else if (v < -1) v = -1;
    return v;
  }

  const order = [[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
  const fingerCurl = order.map(f => fingerCurlFor(f));
  const fingerVerticalDir = order.map(f => fingerVerticalFor(f));

  return { normXY: norm, fingerCurl, fingerVerticalDir };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < n; i++) {
    const ai = a[i];
    const bi = b[i];
    dot += ai * bi;
    na += ai * ai;
    nb += bi * bi;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

export function poseDistance(a: PoseFeatures, b: PoseFeatures): number {
  const simXY = cosineSimilarity(a.normXY, b.normXY);
  const simCurl = cosineSimilarity(a.fingerCurl, b.fingerCurl);
  const simVert = cosineSimilarity(a.fingerVerticalDir, b.fingerVerticalDir);
  const sim = 0.5 * simXY + 0.3 * simCurl + 0.2 * simVert;
  return 1 - sim; // 0 best, 1 worst
}

export function poseSimilarity(a: PoseFeatures, b: PoseFeatures): number {
  return 1 - poseDistance(a, b);
}

export function mirrorPoseFeaturesHorizontally(src: PoseFeatures): PoseFeatures {
  // Flip X for each (x,y) pair in normXY; keep y, curl and vertical direction the same
  const outXY: number[] = src.normXY.slice();
  for (let i = 0; i < outXY.length; i += 2) {
    outXY[i] = -outXY[i]; // flip x
  }
  return {
    normXY: outXY,
    fingerCurl: src.fingerCurl.slice(),
    fingerVerticalDir: src.fingerVerticalDir.slice(),
  };
}


