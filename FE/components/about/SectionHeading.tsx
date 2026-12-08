interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wide text-[#F97316]">
        <span className="h-px w-6 bg-[#F97316]" />
        {eyebrow}
        <span className="h-px w-6 bg-[#F97316]" />
      </p>
      <h2 className="mt-2 text-2xl font-bold text-[#15355E] sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-[15px] text-[#777777]">{description}</p>}
    </div>
  );
}
