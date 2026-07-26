type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ className = '', children, ...props }: ButtonProps) {
  return (
    <button
      className={`rounded-xl px-5 py-2.5 font-medium transition-all duration-200 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
