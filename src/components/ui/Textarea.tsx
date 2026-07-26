type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className = '', ...props }: TextareaProps) {
  return (
    <textarea
      className={`w-full rounded-xl border px-4 py-3 outline-none transition ${className}`}
      {...props}
    />
  );
}
