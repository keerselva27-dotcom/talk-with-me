import { Mic, Languages, HeartHandshake } from 'lucide-react';
import Button from '../components/Button';
import PageShell from '../components/PageShell';
import SafetyNote from '../components/SafetyNote';

interface Props {
  onStart: () => void;
  onLanguages: () => void;
  onSupport: () => void;
  bookingNotice?: string | null;
}
const WAVE_BARS = [34, 50, 66, 48, 72, 56, 40, 62, 76, 58, 44, 68, 52, 36];

export default function WelcomePage({ onStart, onLanguages, onSupport, bookingNotice }: Props) {
  return (
    <PageShell>
      <div className="relative flex flex-1 flex-col justify-center py-10">
        <p className="mb-6 font-display text-2xl text-lavender-600">Talk With Me</p>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          Sometimes, you don't need an answer. You just need someone to listen.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-700">
          Say what's on your mind out loud. No one interrupts, and no one judges. Take as long as you need.
        </p>
        {bookingNotice && (
          <aside
            role="status"
            className="mt-6 self-start rounded-2xl bg-sky-100 px-4 py-3 text-left ring-1 ring-sky-400 lg:absolute lg:left-0 lg:top-20 lg:mt-0 lg:w-72 lg:-translate-x-[calc(100%+4rem)]"
          >
            <p className="text-sm font-medium text-sky-600">Booking confirmed</p>
            <p className="mt-1 text-sm text-ink-700">{bookingNotice}</p>
          </aside>
        )}
        <div className="mt-10">
          <button
            type="button"
            aria-label="Start Talking"
            onClick={onStart}
            className="group w-full max-w-2xl rounded-3xl bg-lavender-100 p-6 text-left shadow-sm ring-1 ring-lavender-200 transition-all hover:bg-lavender-200 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-lavender-600 text-cream-50">
                <Mic size={22} />
              </span>
              <span className="text-sm text-ink-700">Private in this tab • Nothing uploaded</span>
            </div>
            <div className="mt-5 flex h-20 items-end gap-1 rounded-2xl bg-cream-50 px-3" aria-hidden="true">
              {WAVE_BARS.map((h, i) => (
                <span
                  key={i}
                  className="w-full max-w-[8px] rounded-full bg-lavender-400 animate-pulse"
                  style={{ height: `${h}%`, animationDelay: `${i * 90}ms`, animationDuration: '1.8s' }}
                />
              ))}
            </div>
            <div className="mt-5 flex items-end justify-between gap-3">
              <span className="font-display text-3xl leading-none">Start Talking</span>
              <span className="text-sm text-ink-700 transition-transform group-hover:translate-x-1">Begin now →</span>
            </div>
          </button>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" onClick={onSupport} icon={<HeartHandshake size={20} />}>
              Explore Professional Support
            </Button>
          </div>
        </div>
        <button onClick={onLanguages} className="mt-6 inline-flex items-center gap-2 self-start rounded-full py-2 text-sm text-ink-700 underline underline-offset-4 hover:text-ink-900">
          <Languages size={16} /> Language preferences
        </button>
      </div>
      <p className="rounded-2xl bg-cream-200 px-5 py-4 text-sm text-ink-700">
        Your voice belongs to you. Nothing is saved unless you choose.
      </p>
      <SafetyNote className="mt-4" />
    </PageShell>
  );
}
