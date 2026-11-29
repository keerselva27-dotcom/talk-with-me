import { Check } from 'lucide-react';
import DemoBadge from '../components/DemoBadge';
import PageShell from '../components/PageShell';
import { LANGUAGES } from '../data/languages';

interface Props { speakingLang: string; onChange: (code: string) => void; onBack: () => void }

export default function LanguagePage({ speakingLang, onChange, onBack }: Props) {
  return (
    <PageShell onBack={onBack} title="Language preferences">
      <DemoBadge>
        Two different things: the language this app is shown in, and the language you speak. Right now the app is shown in English only. In the AI conversation screen, voice-to-text and translation to English are best-effort browser features and may be imperfect for mixed-language speech.
      </DemoBadge>

      <fieldset className="mt-6">
        <legend className="mb-3 text-sm text-ink-700">I usually speak in</legend>
        <div className="flex flex-col gap-3">
          {LANGUAGES.map((l) => {
            const selected = l.code === speakingLang;
            return (
              <label key={l.code}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 ring-1 transition-colors focus-within:ring-2 focus-within:ring-sky-600 ${selected ? 'bg-lavender-100 ring-lavender-400' : 'bg-cream-50 ring-cream-200 hover:bg-cream-200'}`}>
                <input type="radio" name="speaking" value={l.code} checked={selected} onChange={() => onChange(l.code)} className="sr-only" />
                <span>
                  <span className="block text-lg">{l.name} <span className="text-ink-500">{l.native}</span></span>
                  <span className="mt-1 block text-sm text-ink-500">
                    App interface: {l.interfaceAvailable ? 'available' : 'not translated yet'}. AI chat voice input: best-effort support in compatible browsers.
                  </span>
                </span>
                {selected && <Check size={22} className="shrink-0 text-lavender-600" aria-label="Selected" />}
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="mt-6 text-sm text-ink-500">
        Your choice labels your recording session and sets the default voice-input language in AI chat. It is kept in memory and is forgotten when you close the tab.
      </p>
    </PageShell>
  );
}
