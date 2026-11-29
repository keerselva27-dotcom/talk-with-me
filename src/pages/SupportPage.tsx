import { useState } from 'react';
import { CalendarCheck, Phone } from 'lucide-react';
import Button from '../components/Button';
import DemoBadge from '../components/DemoBadge';
import PageShell from '../components/PageShell';
import { DEMO_PROFESSIONALS } from '../data/professionals';
import type { Professional } from '../types';

type Step = { kind: 'list' } | { kind: 'slots'; pro: Professional } | { kind: 'done'; pro: Professional; slot: string };

interface Props {
  onBack: () => void;
  onBooked: (details: { proName: string; slot: string }) => void;
}

export default function SupportPage({ onBack, onBooked }: Props) {
  const [step, setStep] = useState<Step>({ kind: 'list' });
  const [slot, setSlot] = useState<string | null>(null);

  const back = () => {
    if (step.kind === 'list') return onBack();
    setSlot(null);
    setStep({ kind: 'list' });
  };

  return (
    <PageShell onBack={back} title="Professional support">
      <DemoBadge>
        Demonstration only. The people below are made-up sample profiles, and no real booking is made or sent anywhere.
      </DemoBadge>

      {step.kind === 'list' && (
        <>
          <ul className="mt-6 flex flex-col gap-4">
            {DEMO_PROFESSIONALS.map((p) => (
              <li key={p.id} className="rounded-3xl bg-cream-50 p-5 ring-1 ring-cream-200">
                <span className="rounded-full bg-lavender-100 px-3 py-1 text-xs font-medium text-lavender-600">Demo profile</span>
                <h2 className="mt-3 font-display text-xl">{p.name}</h2>
                <p className="text-sm text-ink-500">{p.title}</p>
                <p className="mt-3 text-ink-700">{p.about}</p>
                <p className="mt-3 text-sm"><span className="text-ink-500">Specialisations:</span> {p.specialisations.join(', ')}</p>
                <p className="mt-1 text-sm"><span className="text-ink-500">Languages:</span> {p.languages.join(', ')}</p>
                <Button className="mt-4" variant="secondary" onClick={() => setStep({ kind: 'slots', pro: p })} icon={<CalendarCheck size={18} />}>
                  Try the demo booking
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-3xl bg-sky-100 p-5">
            <h2 className="flex items-center gap-2 font-display text-lg"><Phone size={18} /> Need to talk to someone now?</h2>
            <p className="mt-2 text-sm text-ink-700">
              Tele-MANAS is a free mental health helpline run by the Government of India. Call 14416 or 1-800-891-4416. If you are in immediate danger, call 112.
            </p>
          </div>
        </>
      )}

      {step.kind === 'slots' && (
        <section className="mt-6">
          <h2 className="font-display text-2xl">Choose a time with {step.pro.name}</h2>
          <p className="mt-1 text-sm text-ink-500">Sample time slots (demo)</p>
          <div role="radiogroup" aria-label="Time slots" className="mt-4 flex flex-wrap gap-3">
            {step.pro.slots.map((s) => (
              <button key={s} role="radio" aria-checked={slot === s} onClick={() => setSlot(s)}
                className={`rounded-full px-5 py-3 ring-1 transition-colors ${slot === s ? 'bg-lavender-100 ring-lavender-400' : 'bg-cream-50 ring-cream-200 hover:bg-cream-200'}`}>
                {s}
              </button>
            ))}
          </div>
          <Button
            className="mt-8"
            disabled={!slot}
            onClick={() => {
              if (!slot) return;
              onBooked({ proName: step.pro.name, slot });
              setStep({ kind: 'done', pro: step.pro, slot });
            }}
          >
            Confirm demo booking
          </Button>
        </section>
      )}

      {step.kind === 'done' && (
        <section className="mt-6 rounded-3xl bg-cream-50 p-6 ring-1 ring-cream-200">
          <h2 className="font-display text-2xl">Demo booking complete</h2>
          <p className="mt-3 text-ink-700">
            This is how a confirmation could look for {step.pro.name} on {step.slot}. Nothing was booked, and no information was stored or sent.
          </p>
          <Button className="mt-6" variant="secondary" onClick={back}>Back to profiles</Button>
        </section>
      )}
    </PageShell>
  );
}
