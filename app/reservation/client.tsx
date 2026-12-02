"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pack, promo } from "@/lib/copy";
import { packSamples, photoSrc } from "@/lib/media";

/**
 * Reservation en deux temps (le calendrier Google gere le creneau et
 * l'acompte), version interactive inspiree des index de sites creatifs :
 * les packs sont de grandes rangees typographiques qui s'inversent au
 * survol, une photo flottante suit le curseur, le detail du pack se
 * recompose en cascade et le prix compte jusqu'a sa valeur. Le bouton de
 * reservation vit HORS de la zone animee : son lien est toujours celui du
 * pack courant.
 */

/* Survol souris uniquement (pas de photo flottante au doigt). */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

/** Prix qui compte jusqu'a sa valeur a chaque changement de pack. */
function AnimatedPrice({ value, suffix }: { value: number; suffix?: string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(mv, value, {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce, mv]);
  return (
    <span>
      {shown}€{suffix && (
        <span className="text-[15px] font-light text-blue-pale"> {suffix}</span>
      )}
    </span>
  );
}

/** Leger aimant vers le curseur (desktop), pour le bouton de reservation. */
function Magnetic({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const x = useSpring(useMotionValue(0), { stiffness: 320, damping: 22 });
  const y = useSpring(useMotionValue(0), { stiffness: 320, damping: 22 });
  const ref = useRef<HTMLDivElement>(null);
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={(e) => {
        if (!enabled || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

const fan = [-5, 2, -3];

export function ReservationClient({ packs }: { packs: readonly Pack[] }) {
  const params = useSearchParams();
  const initial = useMemo(() => {
    const q = params.get("pack");
    return (packs.find((p) => p.id === q)?.id ?? packs[0].id) as Pack["id"];
  }, [params, packs]);

  const [selected, setSelected] = useState<Pack["id"]>(initial);
  const [hovered, setHovered] = useState<Pack["id"] | null>(null);
  const pack = packs.find((p) => p.id === selected)!;
  const reduce = useReducedMotion();
  const fine = useFinePointer();

  /* Photo flottante qui suit le curseur au-dessus de l'index des packs. */
  const listRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 260, damping: 26 });
  const py = useSpring(my, { stiffness: 260, damping: 26 });
  // Decalage : la photo flotte au-dessus et a droite du curseur.
  const previewX = useTransform(px, (v) => v + 14);
  const previewY = useTransform(py, (v) => v - 258);
  const preview = hovered && fine && !reduce ? hovered : null;

  return (
    <>
      {/* ============ 1. L'INDEX DES PACKS ============ */}
      <div className="mt-14">
        <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-2">
          1. Choisissez votre pack
        </div>
        <div
          ref={listRef}
          className="relative"
          onMouseMove={(e) => {
            const r = listRef.current?.getBoundingClientRect();
            if (!r) return;
            mx.set(e.clientX - r.left);
            my.set(e.clientY - r.top);
          }}
          onMouseLeave={() => setHovered(null)}
        >
          {packs.map((p, i) => {
            const active = p.id === selected;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(p.id)}
                onMouseEnter={(e) => {
                  setHovered(p.id);
                  const r = listRef.current?.getBoundingClientRect();
                  if (r) {
                    mx.jump(e.clientX - r.left);
                    my.jump(e.clientY - r.top);
                  }
                }}
                className={`group relative block w-full text-left border-t border-beige-mid last:border-b overflow-hidden focus-visible:outline-2 focus-visible:outline-blue transition-colors ${
                  active ? "bg-blue" : "bg-transparent"
                }`}
              >
                {/* Voile bleu qui monte au survol */}
                {!active && (
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-blue translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                )}
                <span className="relative z-10 grid grid-cols-[42px_1fr_auto] sm:grid-cols-[72px_1fr_auto] items-baseline gap-3 sm:gap-6 py-5 sm:py-7 px-3 sm:px-6">
                  <span
                    className={`font-display italic text-[15px] sm:text-[18px] transition-colors duration-300 ${
                      active ? "text-[#FFC93C]" : "text-blue-light group-hover:text-[#FFC93C]"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`display leading-[0.95] transition-colors duration-300 ${
                      active ? "text-beige" : "text-blue group-hover:text-beige"
                    }`}
                    style={{ fontSize: "clamp(34px, 6.5vw, 84px)" }}
                  >
                    {p.name}
                  </span>
                  <span className="text-right">
                    <span
                      className={`block font-display text-[18px] sm:text-[24px] transition-colors duration-300 ${
                        active ? "text-beige" : "text-blue group-hover:text-beige"
                      }`}
                    >
                      {promo.active && p.promoPriceLabel ? p.promoPriceLabel : p.priceLabel}
                    </span>
                    {p.unit && (
                      <span
                        className={`block text-[10px] tracking-[1.5px] uppercase transition-colors duration-300 ${
                          active ? "text-blue-pale" : "text-text-light group-hover:text-blue-pale"
                        }`}
                      >
                        {p.unit}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}

          {/* La photo qui suit le curseur */}
          <AnimatePresence>
            {preview && packSamples[preview] && (
              <motion.div
                key={preview}
                initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 3 }}
                exit={{ opacity: 0, scale: 0.9, rotate: 6 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-0 z-20 w-[180px] aspect-[3/4] pointer-events-none overflow-hidden shadow-[0_30px_60px_-20px_rgba(13,32,53,0.55)]"
                style={{ x: previewX, y: previewY }}
              >
                <Image
                  src={packSamples[preview][0].thumb}
                  alt=""
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ============ 2. LE DETAIL + LA RESERVATION ============ */}
      <div className="grid lg:grid-cols-[1fr_minmax(0,420px)] gap-8 mt-14 items-start">
        {/* Detail anime du pack choisi */}
        <div className="bg-paper border border-beige-mid p-8 sm:p-10 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={pack.id}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="font-display text-3xl text-blue">{pack.name}</div>
                {promo.active && pack.promoPriceLabel && (
                  <span className="bg-blue text-beige text-[10px] font-semibold tracking-[1.5px] uppercase px-3 py-1">
                    {promo.label} {promo.untilLabel}
                  </span>
                )}
              </div>
              {pack.description && (
                <p className="text-[14px] font-light text-blue-mid italic mb-7 max-w-md">
                  {pack.description}
                </p>
              )}

              <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-3">
                Ce qui est inclus
              </div>
              <motion.ul
                className="flex flex-col gap-2 mb-7"
                initial={reduce ? false : "hidden"}
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
              >
                {pack.features.map((f) => (
                  <motion.li
                    key={f}
                    variants={{
                      hidden: { opacity: 0, x: -16 },
                      show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
                    }}
                    className="text-[13px] font-light text-blue-mid flex gap-3 leading-[1.55]"
                  >
                    <span className="text-[#FFC93C] shrink-0">-</span>
                    <span>{f}</span>
                  </motion.li>
                ))}
              </motion.ul>

              {pack.options && pack.options.length > 0 && (
                <div className="pt-5 border-t border-beige-mid mb-7">
                  <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-3">
                    Options
                  </div>
                  <ul className="flex flex-col gap-2">
                    {pack.options.map((o) => (
                      <li
                        key={o}
                        className="text-[13px] font-light text-blue-mid flex gap-3 leading-[1.55]"
                      >
                        <span className="text-blue-light shrink-0">+</span>
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* L'eventail de photos du pack */}
              {packSamples[pack.id] && (
                <div className="pt-6 border-t border-beige-mid">
                  <div className="flex items-end justify-between gap-4 mb-5">
                    <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light">
                      Un aperçu du travail
                    </div>
                    <Link
                      href="/experiences"
                      className="text-[10px] font-medium tracking-[2px] uppercase text-blue hover:text-blue-light transition-colors whitespace-nowrap"
                    >
                      Voir plus →
                    </Link>
                  </div>
                  <div className="flex justify-center sm:justify-start gap-0 pl-2 pb-2">
                    {packSamples[pack.id].map((ph, i) => (
                      <motion.div
                        key={ph.src}
                        initial={reduce ? false : { opacity: 0, y: 26, rotate: 0 }}
                        animate={{ opacity: 1, y: 0, rotate: fan[i % fan.length] }}
                        whileHover={reduce ? undefined : { rotate: 0, scale: 1.06, zIndex: 5 }}
                        transition={{ duration: 0.45, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                        className="relative w-[30%] sm:w-[31%] aspect-[3/4] overflow-hidden bg-beige-dark shadow-[0_18px_40px_-18px_rgba(13,32,53,0.45)] -ml-2 first:ml-0"
                      >
                        <Image
                          src={ph.thumb}
                          alt={`Exemple de shooting, pack ${pack.name}`}
                          fill
                          sizes="(max-width: 1024px) 30vw, 220px"
                          className="object-cover"
                        />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Reservation : HORS de la zone animee, le lien suit toujours le
            pack courant (pas de lien perime pendant une transition). */}
        <div className="bg-blue text-beige p-7 sm:p-8 lg:sticky lg:top-[96px]">
          <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-pale mb-4">
            2. Sélectionnez votre créneau
          </div>
          {promo.active && pack.promoPriceLabel && (
            <div className="text-[15px] font-light text-blue-pale line-through leading-none mb-1">
              {pack.priceLabel}
              {pack.unit && ` ${pack.unit}`}
            </div>
          )}
          <div className="font-display text-[52px] font-light leading-none mb-5">
            {promo.active && pack.promoPriceLabel ? (
              <>
                {pack.promoPriceLabel}
                {pack.unit && (
                  <span className="text-[15px] font-light text-blue-pale"> {pack.unit}</span>
                )}
              </>
            ) : (
              <AnimatedPrice value={pack.price} suffix={pack.unit} />
            )}
          </div>
          <p className="text-[13px] font-light text-blue-pale leading-[1.65] mb-6">
            Réservation et acompte gérés dans le même calendrier. Une fois le
            créneau choisi et l&apos;acompte réglé, vous recevez une
            confirmation par email.
          </p>
          {pack.calendarUrl ? (
            <Magnetic enabled={fine && !reduce}>
              <a
                href={pack.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light w-full text-center block"
              >
                Réserver le pack {pack.name} →
              </a>
            </Magnetic>
          ) : (
            <p className="text-[12px] text-blue-pale italic">
              Calendrier bientôt disponible pour ce pack. Pour réserver,
              écrivez-nous à hello@comjam.fr.
            </p>
          )}
          <p className="text-[11px] font-light text-blue-pale italic mt-4 leading-[1.6]">
            Acompte de 50% à la réservation, solde le jour du shooting.
          </p>
        </div>
      </div>
    </>
  );
}

/**
 * Photos flottantes autour du titre du hero : derive lente et legere
 * rotation, masquees en mobile et avec prefers-reduced-motion.
 */
export function FloatingShots() {
  const reduce = useReducedMotion();
  const shots: Array<{ src: string; top: string; right: string; w: number; r: number; delay: number }> = [
    { src: photoSrc(11, true), top: "4%", right: "4%", w: 150, r: 6, delay: 0 },
    { src: photoSrc(23, true), top: "34%", right: "17%", w: 120, r: -5, delay: 0.9 },
    { src: photoSrc(19, true), top: "58%", right: "2%", w: 135, r: 3, delay: 1.7 },
  ];
  if (reduce) return null;
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none hidden lg:block">
      {shots.map((s) => (
        <motion.div
          key={s.src}
          initial={{ opacity: 0, y: 28, rotate: 0 }}
          animate={{ opacity: 1, y: [0, -12, 0], rotate: s.r }}
          transition={{
            opacity: { duration: 0.8, delay: 0.4 + s.delay * 0.3 },
            rotate: { duration: 0.8, delay: 0.4 + s.delay * 0.3 },
            y: { duration: 5.5, delay: s.delay, repeat: Infinity, ease: "easeInOut" },
          }}
          className="absolute overflow-hidden shadow-[0_30px_60px_-25px_rgba(13,32,53,0.5)]"
          style={{ top: s.top, right: s.right, width: s.w, aspectRatio: "3/4" }}
        >
          <Image src={s.src} alt="" fill sizes="150px" className="object-cover" />
        </motion.div>
      ))}
    </div>
  );
}
