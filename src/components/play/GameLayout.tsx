'use client';

import GestureDetector from '@/components/GestureDetector';

type GameLayoutProps = {
  dominantHand: 'Left' | 'Right' | null;
  onRestart: () => void;
};

export default function GameLayout({ dominantHand, onRestart }: GameLayoutProps) {
  return (
    <section className="mx-auto max-w-6xl px-6 pt-6 pb-16">
      {/* Status bar */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          <span>Camera active</span>
        </div>
        <div className="flex items-center gap-4">
          {dominantHand && <span>Dominant hand: <span className="text-gray-200 font-medium">{dominantHand}</span></span>}
          <button className="rounded-md border border-white/10 px-3 py-1.5 hover:bg-white/5" onClick={onRestart}>Restart</button>
        </div>
      </div>

      <div className="mt-6 grid md:grid-cols-3 gap-6 items-start">
        {/* Instructions / prompts */}
        <div className="md:col-span-1 space-y-3">
          <div className="p-5 rounded-xl border border-white/10 bg-white/5">
            <div className="text-xs uppercase tracking-wide text-gray-500">To get started</div>
            <ul className="mt-2 text-sm list-disc list-inside space-y-1 text-gray-300">
              <li>Place your hand so it's visible on the screen</li>
              <li>Turn your hand to the side</li>
              <li>Turn your hand so it faces down</li>
              <li>Turn your hand so it faces up</li>
            </ul>
          </div>
          <div className="p-5 rounded-xl border border-white/10 bg-white/5">
            <div className="text-xs uppercase tracking-wide text-gray-500">Hint</div>
            <p className="mt-2 text-sm text-gray-300">Make sure your hand is well lit and inside the frame.</p>
          </div>
        </div>

        {/* Main detector */}
        <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] p-5">
          <GestureDetector />
        </div>
      </div>
    </section>
  );
}


