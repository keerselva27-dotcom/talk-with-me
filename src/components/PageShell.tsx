import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface Props { children: ReactNode; onBack?: () => void; title?: string }

export default function PageShell({ children, onBack, title }: Props) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-6 pb-10 pt-6">
      {onBack && (
        <header className="mb-6 flex items-center gap-2">
          <button onClick={onBack} aria-label="Go back" className="-ml-2 rounded-full p-2 text-ink-700 hover:bg-cream-200">
            <ArrowLeft size={22} />
          </button>
          {title && <h1 className="font-display text-xl">{title}</h1>}
        </header>
      )}
      <div className="animate-rise flex flex-1 flex-col">{children}</div>
    </main>
  );
}
