'use client';

type OnboardingProps = {
  onStart: () => void;
};

export default function Onboarding({ onStart }: OnboardingProps) {
  return (
    <section className="mx-auto max-w-4xl px-6 pt-14 pb-16">
      <div className="text-center">
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight">
          Learn with your webcam
        </h1>
        <p className="mt-4 text-base md:text-lg text-gray-400 max-w-2xl mx-auto">
          This experience uses your webcam and on-device machine learning to analyze handshapes. No video is uploaded or stored remotely.
        </p>
      </div>

      <div className="mt-10 flex items-center justify-center gap-3">
        <button
          className="rounded-lg border border-white/10 px-5 py-3 text-sm font-medium hover:bg-white/5"
          onClick={onStart}
        >
          Turn on Webcam
        </button>
        <button
          className="rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-3 text-sm font-medium"
          onClick={onStart}
        >
          Start
        </button>
      </div>
    </section>
  );
}


