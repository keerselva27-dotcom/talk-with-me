import { ShieldAlert } from 'lucide-react';

export default function SafetyNote({ className = '' }: { className?: string }) {
  return (
    <aside aria-label="Important information" className={`flex items-start gap-3 rounded-2xl bg-lavender-100 px-5 py-4 text-sm text-ink-700 ${className}`}>
      <ShieldAlert size={18} className="mt-0.5 shrink-0 text-lavender-600" />
      <p>
        Talk With Me is a space to express how you feel. It is not therapy, medical advice, a diagnosis or emergency support, and it does not replace a mental health professional. If you are in crisis or in immediate danger, call 112 or Tele-MANAS on 14416.
      </p>
    </aside>
  );
}
