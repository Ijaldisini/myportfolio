type HeadingProps = {
  title: string;
  subtitle?: string;
};

export function Heading({ title, subtitle }: HeadingProps) {
  return (
    <div className="space-y-3">
      <h2 className="text-4xl font-bold">{title}</h2>

      {subtitle && <p className="text-slate-400">{subtitle}</p>}
    </div>
  );
}
