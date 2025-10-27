'use client';

type HandSelectorProps = {
  onSelect: (hand: 'Left' | 'Right') => void;
  onSkip: () => void;
};

export default function HandSelector({ onSelect, onSkip }: HandSelectorProps) {
  return (
    <section className="mx-auto max-w-3xl px-6 pt-10 pb-16">
      <div className="text-center">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Are you left or right handed?</h2>
        <p className="mt-3 text-sm text-gray-400">Choose the hand you want to use for the activity. You should use your dominant hand.</p>
      </div>
      <div className="mt-8 flex items-center justify-center gap-4">
        <button
          className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium hover:bg-white/5"
          onClick={() => onSelect('Left')}
        >Left</button>
        <button
          className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium hover:bg-white/5"
          onClick={() => onSelect('Right')}
        >Right</button>
        <button
          className="rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-medium"
          onClick={onSkip}
        >Skip</button>
      </div>
    </section>
  );
}


