import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router';

const variants = {
  primary: 'bg-brand text-white hover:bg-emerald-800',
  secondary: 'border border-slate-300 bg-white hover:bg-slate-100',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

const base =
  'cursor-pointer rounded-md px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
};

export function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}

type ButtonLinkProps = LinkProps & { variant?: keyof typeof variants };

/** A link that looks like a button, for actions that open a page. */
export function ButtonLink({ variant = 'primary', ...rest }: ButtonLinkProps) {
  return (
    <Link className={`inline-block ${base} ${variants[variant]}`} {...rest} />
  );
}
