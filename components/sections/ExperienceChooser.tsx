"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { contentTrip } from "@/lib/copy";
import { Label } from "@/components/ui/Label";

/**
 * Page de choix plein ecran des retours d'experience : deux panneaux
 * (Edition 01 Amsterdam, Edition 02 Lanzarote) qui s'ouvrent comme un
 * rideau au chargement. Au clic, zoom plein page dans le panneau choisi
 * puis navigation vers la page de l'edition.
 */

type EditionSlug = "amsterdam" | "lanzarote";

const editions: Array<{
  slug: EditionSlug;
  number: string;
  city: string;
  note: string;
  image: string;
  origin: string;
}> = [
  {
    slug: "amsterdam",
    number: "Édition 01",
    city: "Amsterdam",
    note: "Sessions photo, ateliers et moments partagés.",
    image: contentTrip.gallery.photos[0].thumb,
    origin: "35% 35%",
  },
  {
    slug: "lanzarote",
    number: "Édition 02",
    city: "Lanzarote",
    note: "Les images arrivent très bientôt.",
    image: "/media/content-trip/villa-thumb.jpg",
    origin: "65% 65%",
  },
];

export function ExperienceChooser() {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [chosen, setChosen] = useState<EditionSlug | null>(null);

  const choose = (slug: EditionSlug) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (chosen) return;
    if (reduce) {
      router.push(`/experiences/${slug}`);
      return;
    }
    setChosen(slug);
    window.setTimeout(() => router.push(`/experiences/${slug}`), 850);
  };

  const origin = editions.find((ed) => ed.slug === chosen)?.origin ?? "50% 50%";

  return (
    <section className="relative h-[100svh] overflow-hidden bg-blue-deep">
      {/* Les deux panneaux, zoomes d'un bloc vers l'edition choisie */}
      <motion.div
        className="absolute inset-0 flex flex-col sm:flex-row"
        animate={chosen && !reduce ? { scale: 2.6 } : { scale: 1 }}
        transition={{ duration: 0.9, ease: [0.55, 0, 0.3, 1] }}
        style={{ transformOrigin: origin }}
      >
        {editions.map((ed, i) => (
          <motion.div
            key={ed.slug}
            className="relative flex-1 overflow-hidden"
            initial={reduce ? false : { x: i === 0 ? "-100%" : "100%" }}
            animate={{
              x: 0,
              opacity: chosen && chosen !== ed.slug ? 0 : 1,
            }}
            transition={{
              x: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.45 },
            }}
          >
            <Link
              href={`/experiences/${ed.slug}`}
              onClick={choose(ed.slug)}
              className="group block relative h-full w-full"
            >
              <motion.div
                className="absolute inset-0"
                animate={chosen === ed.slug ? { scale: 1.22 } : { scale: 1 }}
                transition={{ duration: 0.9, ease: [0.55, 0, 0.3, 1] }}
              >
                <Image
                  src={ed.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  priority
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </motion.div>
              <div className="absolute inset-0 bg-blue-deep/60 transition-colors duration-500 group-hover:bg-blue-deep/35" />

              {/* Contenu du panneau */}
              <motion.div
                className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6"
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              >
                <Label light>Com&apos;Jam Content Trip</Label>
                <div
                  className="display display-light mt-5 leading-none"
                  style={{ fontSize: "clamp(34px, 4.5vw, 72px)" }}
                >
                  {ed.number}
                </div>
                <div
                  className="font-display italic text-blue-pale mt-2"
                  style={{ fontSize: "clamp(26px, 3.5vw, 54px)" }}
                >
                  {ed.city}
                </div>
                <p className="text-[13px] font-light text-blue-pale/90 mt-5 max-w-[260px] leading-[1.7]">
                  {ed.note}
                </p>
                <span className="mt-8 inline-flex items-center gap-3 text-[11px] font-medium tracking-[2.5px] uppercase text-beige opacity-70 transition-all duration-300 group-hover:opacity-100 group-hover:gap-5">
                  Entrer <span aria-hidden>→</span>
                </span>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Couture doree entre les deux panneaux */}
      {!chosen && (
        <motion.div
          aria-hidden
          className="absolute left-0 right-0 top-1/2 h-px sm:left-1/2 sm:top-0 sm:bottom-0 sm:right-auto sm:h-auto sm:w-px bg-[#FFC93C]/60 pointer-events-none"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        />
      )}

      {/* Fondu vers la page choisie */}
      <motion.div
        className="absolute inset-0 bg-blue-deep pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: chosen && !reduce ? 1 : 0 }}
        transition={{ delay: chosen ? 0.45 : 0, duration: 0.4 }}
      />
    </section>
  );
}
