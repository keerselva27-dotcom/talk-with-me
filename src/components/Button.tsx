import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
}

const styles: Record<Variant, string> = {
  primary: 'bg-ink-900 text-cream-50 hover:bg-ink-700',
  secondary: 'bg-lavender-100 text-ink-900 hover:bg-lavender-200',
  quiet: 'bg-transparent text-ink-700 hover:bg-cream-200',
  danger: 'bg-transparent text-red-800 hover:bg-red-50'
};

export default function Button({ variant = 'primary', icon, children, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}
