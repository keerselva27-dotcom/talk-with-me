import { Info } from 'lucide-react';

export default function DemoBadge({ children }: { children: string }) {
  return (
    <p role="note" className="flex items-start gap-2 rounded-2xl bg-sky-100 px-4 py-3 text-sm text-ink-900">
      <Info size={18} className="mt-0.5 shrink-0 text-sky-600" />
      <span>{children}</span>
    </p>
  );
}
