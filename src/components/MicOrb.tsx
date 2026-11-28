import { Mic, Pause } from 'lucide-react';

interface Props { state: 'waiting' | 'recording' | 'paused' }

export default function MicOrb({ state }: Props) {
  const live = state === 'recording';
  return (
    <div className="relative flex h-56 w-56 items-center justify-center" aria-hidden="true">
      <span className={`absolute inset-0 rounded-full bg-lavender-200 ${live ? 'animate-breathe' : 'opacity-40'}`} />
      <span className="absolute inset-6 rounded-full bg-sky-100" />
      <span className="relative flex h-28 w-28 items-center justify-center rounded-full bg-lavender-600 text-cream-50 shadow-lg shadow-lavender-400/40">
        {state === 'paused' ? <Pause size={40} /> : <Mic size={40} />}
      </span>
    </div>
  );
}
