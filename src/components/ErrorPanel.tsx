import { MicOff } from 'lucide-react';
import Button from './Button';

interface Action { label: string; onClick: () => void }
interface Props { title: string; message: string; hint?: string; primary?: Action; secondary: Action }

export default function ErrorPanel({ title, message, hint, primary, secondary }: Props) {
  return (
    <div role="alert" className="flex flex-1 flex-col items-center justify-center text-center">
      <MicOff size={40} className="text-ink-500" />
      <h1 className="mt-4 font-display text-2xl">{title}</h1>
      <p className="mt-3 max-w-sm text-ink-700">{message}</p>
      {hint && <p className="mt-2 max-w-sm text-sm text-ink-500">{hint}</p>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {primary && <Button onClick={primary.onClick}>{primary.label}</Button>}
        <Button variant={primary ? 'quiet' : 'secondary'} onClick={secondary.onClick}>{secondary.label}</Button>
      </div>
    </div>
  );
}
