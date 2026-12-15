export default function Footer() {
  return (
    <footer className="border-t border-border pt-6 text-center">
      <p className="mx-auto max-w-[1400px] px-6 pb-6 text-sm text-muted md:px-10">
        Unofficial fan site. Not affiliated with Roblox or Car Driving Indonesia.
      </p>
      <div
        aria-hidden="true"
        className="pointer-events-none flex flex-col gap-1.5 select-none"
      >
        <div className="h-3 bg-[var(--stripe-1)]" />
        <div className="h-3 bg-[var(--stripe-2)]" />
        <div className="h-3 bg-[var(--stripe-3)]" />
      </div>
    </footer>
  );
}
