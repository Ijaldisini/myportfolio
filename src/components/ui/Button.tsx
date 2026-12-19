import clsx from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({
  className = '',
  children,
  variant = 'primary',
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'rounded-xl px-5 py-2.5 font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        {
          'bg-indigo-600 text-white hover:bg-indigo-700': variant === 'primary',

          'bg-slate-700 text-white hover:bg-slate-600': variant === 'secondary',

          'bg-red-600 text-white hover:bg-red-700': variant === 'danger',

          'bg-transparent text-white hover:bg-white/10': variant === 'ghost',
        },
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
