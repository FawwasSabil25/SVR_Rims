import FeedbackForm from "./FeedbackForm";

const socials = [
  {
    label: "Instagram: severe media",
    display: "severe media",
    href: "https://www.instagram.com/severe_med/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    label: "Roblox profile",
    display: "Roblox",
    href: "https://www.roblox.com/users/2578465008/profile",
    icon: (
      <svg
        viewBox="0 0 28 28"
        width="18"
        height="18"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M6.207 0 .396 19.947a1.48 1.48 0 0 0 .983 1.841L20.158 28l5.81-19.947a1.48 1.48 0 0 0-.983-1.841L6.207 0zm11.24 9.54 2.325 6.748-6.746 2.325-2.326-6.748 6.747-2.325z" />
      </svg>
    ),
  },
  {
    label: "Discord profile",
    display: "Discord",
    href: "https://discord.com/users/531085545187835914",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0c-.164-.394-.406-.875-.618-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.873-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.011c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.01c.12.099.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.04.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.029zM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.095 2.157 2.419 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.175 1.095 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z" />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border pt-12 text-center md:pt-16">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-8 px-6 pb-10 md:px-10">
        <div id="feedback" className="feedback-anchor flex w-full justify-center">
          <FeedbackForm />
        </div>

        <div aria-hidden="true" className="h-px w-full max-w-xl bg-border" />

        <nav aria-label="Social links" className="flex flex-wrap justify-center gap-2">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.label} (opens in a new tab)`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-text transition-colors duration-150 hover:border-accent hover:text-accent"
            >
              {social.icon}
              <span>{social.display}</span>
            </a>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-3">
          <p className="max-w-3xl text-sm text-muted">
            Unofficial fan site.
            <br />
            Not affiliated with Roblox or any driving game assosiated with roblox. All brand names and
            trademarks belong to their respective owners and are used for identification
            only. No endorsement or affiliation is implied. Rim designs shown are custom
            in-game assets, not official products.
          </p>

          <p className="text-sm font-semibold text-text">
            Made with 💖 4 Roblox and Cars by PlebsiVoXx in 2026
          </p>
        </div>
      </div>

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
