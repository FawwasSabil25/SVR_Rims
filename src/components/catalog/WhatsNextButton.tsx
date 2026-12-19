import Link from "next/link";

export default function WhatsNextButton() {
  return (
    <div className="w-full px-6 pb-10 md:px-10">
      <Link
        href="/#whats-next"
        className="mx-auto flex min-h-[56px] w-full max-w-[1400px] items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 text-center text-sm font-semibold uppercase tracking-[0.12em] text-text transition-colors duration-150 hover:border-accent hover:text-accent"
      >
        What&apos;s Next
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
