import React from 'react';
import clsx from 'clsx';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'ghost';
  fullWidth?: boolean;
};

export function Button({ variant = 'primary', className, fullWidth, ...props }: ButtonProps) {
  const base = 'btn';
  const variantClass =
    variant === 'primary' ? 'btn-primary' : variant === 'outline' ? 'btn-outline' : 'hover:bg-muted';
  const widthClass = fullWidth ? 'w-full' : '';
  return <button className={clsx(base, variantClass, widthClass, className)} {...props} />;
}
