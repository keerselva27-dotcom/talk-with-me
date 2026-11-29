import { Mic, Lock, Trash2 } from 'lucide-react';
import Button from '../components/Button';
import PageShell from '../components/PageShell';
import SafetyNote from '../components/SafetyNote';

interface Props { onContinue: () => void; onBack: () => void }

export default function IntroPage({ onContinue, onBack }: Props) {
  const points = [
    { icon: <Mic size={20} />, title: 'When the microphone is used', text: 'Only after you tap the button below and say yes to your browser\'s permission prompt. A "Microphone on" badge stays on screen the whole time it is open, including while paused.' },
    { icon: <Lock size={20} />, title: 'Where your voice goes', text: 'Your audio is held in this tab\'s memory on your device. It is not uploaded by default. If you later choose the optional AI conversation flow, the next screen uses translation and assistant features. It is not saved to this device unless you download it.' },
    { icon: <Trash2 size={20} />, title: 'How to keep or delete it', text: 'You can delete it at any moment. If you close, leave or refresh the page it is gone. Downloading a copy to your own device is the only way to keep it, and only if you choose.' }
  ];
  return (
    <PageShell onBack={onBack} title="Before you begin">
      <ul className="flex flex-col gap-4">
        {points.map((p) => (
          <li key={p.title} className="flex gap-4 rounded-3xl bg-cream-50 p-5 ring-1 ring-cream-200">
            <span className="mt-1 text-lavender-600">{p.icon}</span>
            <div>
              <h2 className="font-display text-lg">{p.title}</h2>
              <p className="mt-1 text-ink-700">{p.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <SafetyNote className="mt-4" />
      <div className="mt-8 flex flex-col gap-3">
        <Button onClick={onContinue} icon={<Mic size={20} />}>Continue and ask for microphone</Button>
        <Button variant="quiet" onClick={onBack}>Not now</Button>
      </div>
    </PageShell>
  );
}
