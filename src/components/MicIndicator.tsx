import type { RecorderStatus } from '../types';

/** Always visible while the microphone is open, on whichever screen the person is on. */
export default function MicIndicator({ status }: { status: RecorderStatus }) {
  if (status !== 'recording' && status !== 'paused') return null;
  const recording = status === 'recording';
  return (
    <div role="status" data-testid="mic-indicator"
      className="fixed left-1/2 top-3 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-sm text-cream-50 shadow-lg">
      <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${recording ? 'animate-pulse bg-red-400' : 'bg-amber-300'}`} />
      {recording ? 'Microphone on, recording' : 'Microphone on, paused (not recording)'}
    </div>
  );
}
