type CardProps = React.HTMLAttributes<HTMLDivElement>;

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div className={`rounded-2xl border p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}
