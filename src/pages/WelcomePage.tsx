import { Mic, Languages, HeartHandshake } from 'lucide-react';
import Button from '../components/Button';
import PageShell from '../components/PageShell';
import SafetyNote from '../components/SafetyNote';

interface Props { onStart: () => void; onLanguages: () => void; onSupport: () => void }

export default function WelcomePage({ onStart, onLanguages, onSupport }: Props) {
  return (
    <PageShell>
      <div className="flex flex-1 flex-col justify-center py-10">
        <p className="mb-6 font-display text-2xl text-lavender-600">Talk With Me</p>
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">
          Sometimes, you don't need an answer. You just need someone to listen.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-700">
          Say what's on your mind out loud. No one interrupts, and no one judges. Take as long as you need.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button onClick={onStart} icon={<Mic size={20} />}>Start Talking</Button>
          <Button variant="secondary" onClick={onSupport} icon={<HeartHandshake size={20} />}>
            Explore Professional Support
          </Button>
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
