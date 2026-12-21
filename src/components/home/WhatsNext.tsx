"use client";

import {
  Root as Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@animate-ui/react/primitives/radix-ui/accordion";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import RimRequestForm from "@/components/home/RimRequestForm";

const ROADMAP = [
  {
    title: "Public accounts",
    benefit: "Sign in and keep your favorite rims on any device.",
    benefitId: "Masuk dan simpan velg favoritmu di perangkat mana pun.",
    status: "Exploring",
    statusId: "Mungkin menyusul",
  },
  {
    title: "Favorite rims",
    benefit: "Save the rims you like so you can find them again fast.",
    benefitId: "Simpan velg yang kamu suka supaya gampang dicari lagi.",
    status: "Exploring",
    statusId: "Mungkin menyusul",
  },
  {
    title: "Submit your own rim",
    benefit: "Share your own custom rims with the community.",
    benefitId: "Bagikan velg buatanmu sendiri ke komunitas.",
    status: "Exploring",
    statusId: "Mungkin menyusul",
  },
  {
    title: "Revamped admin",
    benefit: "A smoother way for me to keep the catalog updated, so new rims show up faster.",
    benefitId: "Cara yang lebih mudah untuk saya menjaga katalog tetap terbaru, supaya velg baru cepat tampil.",
    status: "Exploring",
    statusId: "Mungkin menyusul",
  },
];

export default function WhatsNext() {
  const reduceMotion = useShouldReduceMotion();
  const instantTransition = reduceMotion ? { duration: 0 } : undefined;

  return (
    <>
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
          {ROADMAP.map((item, index) => (
            <li
              key={item.title}
              className="flex flex-col rounded-xl border border-border bg-surface p-5"
            >
              <span
                aria-hidden="true"
                className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-base font-semibold leading-snug text-text">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text">{item.benefit}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted" lang="id">
                {item.benefitId}
              </p>
              <div className="mt-auto pt-5">
                <div className="border-t border-border pt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg px-2.5 py-1 text-xs font-medium text-text">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                    {item.status}
                  </span>
                  <span className="mt-1 block text-xs text-muted" lang="id">
                    {item.statusId}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-8 max-w-[680px] rounded-xl border border-border bg-surface p-6 text-center sm:p-8">
          <p className="text-base leading-relaxed text-text">
            If you like this site and want me to keep going, tell me what you&apos;d like next.
          </p>
          <p className="mt-1 text-xs text-muted" lang="id">
            Kalau kamu suka situs ini dan ingin saya terus lanjut, kasih tahu apa yang kamu mau
            berikutnya.
          </p>
          <div className="mt-4 flex flex-col items-center gap-1">
            <a
              href="#feedback"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-text transition-colors duration-150 hover:bg-accent/90"
            >
              Tell me what you&apos;d like next
            </a>
            <p className="text-xs text-muted" lang="id">
              Kasih tahu apa yang kamu mau berikutnya.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="faq-heading"
        className="catalog-bleed mt-12 border-t border-border px-[calc((100vw_-_100%)/2)] pt-12"
      >
        <h3
          id="faq-heading"
          className="display-heading text-[28px] tracking-tight text-text"
        >
          FAQ
        </h3>
        <p className="mt-1 text-sm text-muted" lang="id">
          Pertanyaan yang sering muncul
        </p>

        <Accordion
          type="single"
          collapsible
          className="mt-5 divide-y divide-border rounded-xl border border-border bg-surface"
        >
          <AccordionItem value="request">
            <AccordionHeader asChild>
              <h4>
                <AccordionTrigger className="group flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-base font-semibold text-text transition-colors duration-150 hover:text-accent">
                  <span className="min-w-0 break-words">
                    Can I request a rim?
                    <span className="mt-0.5 block text-xs font-normal text-muted" lang="id">
                      Bisa request velg?
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-lg leading-none text-muted"
                  >
                    <span className="group-data-[state=open]:hidden">+</span>
                    <span className="hidden group-data-[state=open]:inline">−</span>
                  </span>
                </AccordionTrigger>
              </h4>
            </AccordionHeader>
            <AccordionContent
              forceMount
              transition={instantTransition}
              exitTransition={instantTransition}
            >
              <div className="px-5 pb-5 text-sm leading-relaxed text-text">
                <p>
                  Yes. Tell me what you have in mind below. A reference link or an Asset ID
                  helps, but it&apos;s optional. If you share an Asset ID, it&apos;s only for
                  discussion. I won&apos;t publish or import it automatically.
                </p>
                <p className="mt-1 text-muted" lang="id">
                  Bisa. Ceritakan apa yang kamu bayangkan lewat form di bawah. Link referensi
                  atau Asset ID membantu, tapi opsional. Kalau kamu kirim Asset ID, itu hanya
                  untuk diskusi. Saya tidak akan menerbitkan atau mengimpornya otomatis.
                </p>
                <RimRequestForm />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="roblox-rim">
            <AccordionHeader asChild>
              <h4>
                <AccordionTrigger className="group flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-base font-semibold text-text transition-colors duration-150 hover:text-accent">
                  <span className="min-w-0 break-words">
                    Can you add a rim I found on Roblox?
                    <span className="mt-0.5 block text-xs font-normal text-muted" lang="id">
                      Bisa tambahkan velg yang saya temukan di Roblox?
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-lg leading-none text-muted"
                  >
                    <span className="group-data-[state=open]:hidden">+</span>
                    <span className="hidden group-data-[state=open]:inline">−</span>
                  </span>
                </AccordionTrigger>
              </h4>
            </AccordionHeader>
            <AccordionContent
              transition={instantTransition}
              exitTransition={instantTransition}
            >
              <div className="px-5 pb-5 text-sm leading-relaxed text-text">
                <p>
                  Not automatically. Rims made by other people need a conversation with the
                  asset&apos;s owner first. Send it through the rim request form above with
                  its Asset ID and your Roblox username, and we&apos;ll look into it.
                </p>
                <p className="mt-1 text-muted" lang="id">
                  Tidak otomatis. Velg buatan orang lain perlu obrolan dulu dengan pemilik
                  asset-nya. Kirim lewat form permintaan di atas dengan Asset ID dan username
                  Roblox kamu, nanti kami cek.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="feedback">
            <AccordionHeader asChild>
              <h4>
                <AccordionTrigger className="group flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left text-base font-semibold text-text transition-colors duration-150 hover:text-accent">
                  <span className="min-w-0 break-words">
                    Where can I send feedback?
                    <span className="mt-0.5 block text-xs font-normal text-muted" lang="id">
                      Di mana saya bisa kirim masukan?
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-lg leading-none text-muted"
                  >
                    <span className="group-data-[state=open]:hidden">+</span>
                    <span className="hidden group-data-[state=open]:inline">−</span>
                  </span>
                </AccordionTrigger>
              </h4>
            </AccordionHeader>
            <AccordionContent
              transition={instantTransition}
              exitTransition={instantTransition}
            >
              <div className="px-5 pb-5 text-sm leading-relaxed text-text">
                <p>Use the feedback form at the bottom of this page.</p>
                <p className="mt-1 text-muted" lang="id">
                  Pakai form masukan di bagian bawah halaman ini.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </>
  );
}
