type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-xl border px-4 py-3 outline-none transition ${className}`}
      {...props}
    />
  );
}
