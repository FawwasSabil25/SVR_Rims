import type { ReactNode } from "react";

interface FormSectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export default function FormSection({
  title,
  children,
  className = "",
}: FormSectionProps) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-border bg-surface p-4 md:p-6 ${className}`}
    >
      <h3 className="mb-4 text-base font-semibold text-text">{title}</h3>
      {children}
    </section>
  );
}
