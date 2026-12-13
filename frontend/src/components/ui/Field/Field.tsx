import { type ReactNode, useId } from 'react';

type ControlProps = {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  className: string;
};

type FieldProps = {
  label: string;
  error?: string;
  /** Draws attention to a field that still needs a value. */
  warning?: string;
  children: (control: ControlProps) => ReactNode;
};

/** Wires a label, an error and a warning to whatever control it renders. */
export function Field({ label, error, warning, children }: FieldProps) {
  const id = useId();
  const message = error ?? warning;
  const border = error
    ? 'border-red-600'
    : warning
      ? 'border-amber-500 bg-amber-50'
      : 'border-slate-300 bg-white';

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': message ? `${id}-message` : undefined,
        className: `mt-1 block w-full rounded-md border px-3 py-2 text-sm ${border}`,
      })}
      {message && (
        <p
          id={`${id}-message`}
          className={`mt-1 text-sm ${error ? 'text-red-700' : 'text-amber-800'}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
