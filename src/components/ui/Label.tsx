type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className = '', children, ...props }: LabelProps) {
  return (
    <label className={`mb-2 block text-sm font-medium ${className}`} {...props}>
      {children}
    </label>
  );
}
