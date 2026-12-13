import type { ReactNode } from 'react';

type CardProps = { title?: string; hint?: string; children: ReactNode };

export function Card({ title, hint, children }: CardProps) {
  return (
    <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-6">
      {title && <h2 className="font-semibold">{title}</h2>}
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      <div className={title ? 'mt-4' : ''}>{children}</div>
    </section>
  );
}
