import { Pause, Play, Square } from 'lucide-react';
import Button from '../components/Button';
import ErrorPanel from '../components/ErrorPanel';
import MicOrb from '../components/MicOrb';
import PageShell from '../components/PageShell';
import Waveform from '../components/Waveform';
import { formatTime } from '../utils/format';
import { languageName } from '../data/languages';
import type { RecorderError, RecorderErrorKind, RecorderStatus } from '../types';

interface Props {
  status: RecorderStatus; analyser: AnalyserNode | null; elapsed: number; error: RecorderError | null; speakingLang: string;
  onPause: () => void; onResume: () => void; onStop: () => void; onLeave: () => void; onRetry: () => void;
}

const ERROR_COPY: Record<RecorderErrorKind, { title: string; hint: string; retry: boolean }> = {
  denied: { title: 'Microphone access is blocked', hint: 'Click the lock or microphone icon in your browser\'s address bar, allow the microphone for this site, then try again.', retry: true },
  'no-device': { title: 'No microphone found', hint: 'Plug in or enable a microphone and check your device\'s sound settings, then try again.', retry: true },
  busy: { title: 'Your microphone is in use', hint: 'Close other apps or tabs that are using the microphone, then try again.', retry: true },
  unsupported: { title: 'Recording isn\'t supported here', hint: 'Open Talk With Me in a recent version of Chrome, Edge, Firefox or Safari.', retry: false },
  insecure: { title: 'This page isn\'t secure', hint: 'Browsers only allow microphone access on HTTPS pages or on localhost.', retry: false },
  failed: { title: 'Recording stopped unexpectedly', hint: 'You can start a new recording whenever you are ready.', retry: true },
  empty: { title: 'Nothing was recorded', hint: 'No audio reached the recorder. Check that the right microphone is selected and not muted, then try again.', retry: true }
};

export default function SessionPage({ status, analyser, elapsed, error, speakingLang, onPause, onResume, onStop, onLeave, onRetry }: Props) {
  if (status === 'error' && error) {
    const c = ERROR_COPY[error.kind];
    return (
      <PageShell>
        <ErrorPanel title={c.title} message={error.message} hint={c.hint}
          primary={c.retry ? { label: 'Try again', onClick: onRetry } : undefined}
          secondary={{ label: 'Go back', onClick: onLeave }} />
      </PageShell>
    );
  }

  const label = status === 'recording' ? 'Recording' : status === 'paused' ? 'Paused' : 'Waiting for microphone permission';
  const orb = status === 'recording' ? 'recording' : status === 'paused' ? 'paused' : 'waiting';
  const ready = status === 'recording' || status === 'paused';

  return (
    <PageShell>
      <div className="flex flex-1 flex-col items-center justify-center pt-8 text-center">
        <MicOrb state={orb} />
        <Waveform analyser={analyser} active={status === 'recording'} />
        <p role="status" aria-live="polite" className="mt-4 flex items-center gap-2 text-lg font-medium">
          {status === 'recording' && <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-700" aria-hidden="true" />}
          {label}
        </p>
        <p className="mt-1 font-display text-5xl tabular-nums" aria-label="Elapsed time">{formatTime(elapsed)}</p>
        <p className="mt-6 font-display text-2xl text-ink-700">I'm listening. Take your time.</p>
        <p className="mt-2 max-w-sm text-sm text-ink-500">
          {status === 'paused'
            ? 'Paused. Your microphone is still on, but nothing is being recorded until you resume.'
            : `Speaking in ${languageName(speakingLang)}. Held in this tab's memory only. Not uploaded, not sent to AI, not saved.`}
        </p>
        <div className="mt-10 flex items-center gap-3">
          {status === 'paused' ? (
            <Button variant="secondary" onClick={onResume} icon={<Play size={20} />}>Resume</Button>
          ) : (
            <Button variant="secondary" onClick={onPause} disabled={!ready} icon={<Pause size={20} />}>Pause</Button>
          )}
          <Button onClick={onStop} disabled={!ready} icon={<Square size={18} />}>Stop</Button>
        </div>
        <button onClick={onLeave} className="mt-6 rounded-full px-4 py-2 text-sm text-ink-500 underline underline-offset-4 hover:text-ink-900">
          Discard and leave
        </button>
      </div>
    </PageShell>
  );
}
