import SupportBlock from "@/components/home/SupportBlock";

const ROADMAP = [
  {
    title: "Public accounts",
    benefit: "Sign in and keep your favorite rims on any device.",
    benefitId: "Masuk dan simpan velg favoritmu di perangkat mana pun.",
    status: "Exploring",
    statusId: "Sedang dijajaki",
  },
  {
    title: "Favorite rims",
    benefit: "Save the rims you like so you can find them again fast.",
    benefitId: "Simpan velg yang kamu suka supaya gampang dicari lagi.",
    status: "Exploring",
    statusId: "Sedang dijajaki",
  },
  {
    title: "Submit your own rim",
    benefit: "Share your own custom rims with the community.",
    benefitId: "Bagikan velg buatanmu sendiri ke komunitas.",
    status: "Exploring",
    statusId: "Sedang dijajaki",
  },
  {
    title: "Revamped admin",
    benefit: "A smoother way for me to keep the catalog updated, so new rims show up faster.",
    benefitId: "Cara yang lebih mudah untuk saya menjaga katalog tetap terbaru, supaya velg baru cepat tampil.",
    status: "Exploring",
    statusId: "Sedang dijajaki",
  },
];

export default function WhatsNext() {
  return (
    <section
      id="whats-next"
      aria-labelledby="whats-next-heading"
      className="whats-next-anchor mt-16"
    >
      <h2
        id="whats-next-heading"
        className="display-heading text-[40px] tracking-tight text-text"
      >
        What&apos;s next?
      </h2>
      <p className="mt-4 max-w-[640px] text-[17px] leading-relaxed text-text">
        The site is still growing, and there&apos;s more I want to build. Here&apos;s what
        I&apos;m exploring right now.
      </p>
      <p className="mt-1 max-w-[640px] text-sm leading-relaxed text-muted" lang="id">
        Situs ini masih terus berkembang, dan masih banyak yang ingin saya bangun. Ini yang
        sedang saya jajaki sekarang.
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-4 min-[768px]:grid-cols-2 min-[1100px]:grid-cols-4 md:gap-6">
        {ROADMAP.map((item) => (
          <li
            key={item.title}
            className="flex flex-col rounded-xl border border-border bg-surface p-5"
          >
            <h3 className="text-base font-semibold text-text">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.benefit}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted" lang="id">
              {item.benefitId}
            </p>
            <div className="mt-auto flex flex-col items-start gap-1 pt-5">
              <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-text">
                {item.status}
              </span>
              <span className="text-xs text-muted" lang="id">
                {item.statusId}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <SupportBlock />
    </section>
  );
}
