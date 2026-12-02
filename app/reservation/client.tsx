"use client";

import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pack, promo } from "@/lib/copy";
import { packTable, photoSrc } from "@/lib/media";

/**
 * Reservation en deux temps (le calendrier Google gere le creneau et
 * l'acompte), version accordeon : les packs sont de grandes rangees
 * typographiques, chacune s'ouvre au clic entre les rangees (au-dessus
 * pour le dernier pack) sur ses informations et sa table d'artiste, des
 * tirages jetes en vrac que l'on peut deplacer a la souris. Chaque
 * panneau appartient a un seul pack : son lien de reservation est
 * toujours le bon.
 */

/* Souris fine uniquement (le deplacement des tirages et l'aimant du
   bouton restent desactives au doigt). */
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

/** Prix qui compte de zero a sa valeur a l'ouverture du panneau. */
function AnimatedPrice({ value, suffix }: { value: number; suffix?: string }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) {
      setShown(value);
      return;
    }
    const controls = animate(mv, value, {
      duration: 0.8,
      delay: 0.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce, mv]);
  return (
    <span>
      {shown}€{suffix && (
        <span className="text-[14px] font-light text-blue-pale"> {suffix}</span>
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

/* Positions des tirages jetes sur la table : gauche/haut en %, rotation
   en degres, largeur en px. */
const SCATTER: Array<{ left: number; top: number; rot: number; w: number }> = [
  { left: 1, top: 4, rot: -9, w: 150 },
  { left: 26, top: 1, rot: 6, w: 128 },
  { left: 50, top: 7, rot: -4, w: 158 },
  { left: 76, top: 2, rot: 10, w: 122 },
  { left: 8, top: 46, rot: 7, w: 136 },
  { left: 33, top: 42, rot: -12, w: 152 },
  { left: 60, top: 48, rot: 5, w: 140 },
  { left: 81, top: 52, rot: -7, w: 124 },
  { left: 44, top: 24, rot: 2, w: 112 },
];

/** La table d'artiste : des tirages en vrac, deplacables a la souris. */
function PhotoTable({ packId, packName, fine }: { packId: string; packName: string; fine: boolean }) {
  const reduce = useReducedMotion();
  const tableRef = useRef<HTMLDivElement>(null);
  const photos = packTable[packId] ?? [];
  return (
    <div
      ref={tableRef}
      className="relative h-[340px] sm:h-[420px] overflow-hidden bg-beige-dark/40"
    >
      <div className="absolute bottom-3 right-4 text-[9px] font-medium tracking-[2.5px] uppercase text-blue-light/70 pointer-events-none select-none">
        {fine ? "Déplacez les tirages" : "Nos tirages"}
      </div>
      {photos.map((ph, i) => {
        const s = SCATTER[i % SCATTER.length];
        return (
          <motion.figure
            key={ph.src}
            drag={fine && !reduce}
            dragConstraints={tableRef}
            dragElastic={0.12}
            dragMomentum={false}
            whileDrag={{ scale: 1.07, zIndex: 40, rotate: 0 }}
            whileHover={fine && !reduce ? { scale: 1.04, zIndex: 30 } : undefined}
            initial={reduce ? false : { opacity: 0, y: -46, rotate: 0, scale: 1.08 }}
            animate={{ opacity: 1, y: 0, rotate: s.rot, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute bg-paper p-1.5 pb-6 shadow-[0_18px_38px_-16px_rgba(13,32,53,0.5)] select-none ${
              fine ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.w, zIndex: i }}
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-beige-dark pointer-events-none">
              <Image
                src={ph.thumb}
                alt={`Exemple de shooting, pack ${packName}`}
                fill
                sizes="160px"
                className="object-cover"
                draggable={false}
              />
            </div>
          </motion.figure>
        );
      })}
    </div>
  );
}

/** Le panneau d'un pack, insere entre les rangees de l'accordeon. */
function PackPanel({ pack, fine }: { pack: Pack; fine: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={`panel-${pack.id}`}
      initial={reduce ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={reduce ? undefined : { height: 0, opacity: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden border-t border-beige-mid"
      id={`pack-panel-${pack.id}`}
    >
      <div className="grid lg:grid-cols-[minmax(0,400px)_1fr] bg-paper">
        {/* Les informations et la reservation du pack */}
        <div className="p-7 sm:p-9 border-b lg:border-b-0 lg:border-r border-beige-mid">
          {promo.active && pack.promoPriceLabel && (
            <div className="mb-3">
              <span className="bg-blue text-beige text-[10px] font-semibold tracking-[1.5px] uppercase px-3 py-1">
                {promo.label} {promo.untilLabel}
              </span>
            </div>
          )}
          {pack.description && (
            <p className="text-[14px] font-light text-blue-mid italic mb-6 max-w-md">
              {pack.description}
            </p>
          )}

          <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-3">
            Ce qui est inclus
          </div>
          <motion.ul
            className="flex flex-col gap-2 mb-6"
            initial={reduce ? false : "hidden"}
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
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
            <div className="pt-5 border-t border-beige-mid mb-6">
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

          {/* Reservation du pack : le lien appartient au panneau, donc
              toujours celui du bon pack. */}
          <div className="bg-blue text-beige p-6 -mx-2 sm:mx-0">
            <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-pale mb-3">
              2. Sélectionnez votre créneau
            </div>
            {promo.active && pack.promoPriceLabel && (
              <div className="text-[14px] font-light text-blue-pale line-through leading-none mb-1">
                {pack.priceLabel}
                {pack.unit && ` ${pack.unit}`}
              </div>
            )}
            <div className="font-display text-[42px] font-light leading-none mb-4">
              {promo.active && pack.promoPriceLabel ? (
                <>
                  {pack.promoPriceLabel}
                  {pack.unit && (
                    <span className="text-[14px] font-light text-blue-pale"> {pack.unit}</span>
                  )}
                </>
              ) : (
                <AnimatedPrice value={pack.price} suffix={pack.unit} />
              )}
            </div>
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

        {/* La table d'artiste du pack */}
        <PhotoTable packId={pack.id} packName={pack.name} fine={fine} />
      </div>
    </motion.div>
  );
}

export function ReservationClient({ packs }: { packs: readonly Pack[] }) {
  const params = useSearchParams();
  const initial = useMemo(() => {
    const q = params.get("pack");
    return (packs.find((p) => p.id === q)?.id ?? packs[0].id) as Pack["id"];
  }, [params, packs]);

  const [open, setOpen] = useState<Pack["id"] | null>(initial);
  const fine = useFinePointer();

  return (
    <div className="mt-14">
      <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-2">
        1. Choisissez votre pack
      </div>
      <div>
        {packs.map((p, i) => {
          const active = p.id === open;
          const last = i === packs.length - 1;
          const panel = (
            <AnimatePresence initial={false} key={`slot-${p.id}`}>
              {active && <PackPanel pack={p} fine={fine} />}
            </AnimatePresence>
          );
          return (
            <div key={p.id} className="border-t border-beige-mid last:border-b">
              {/* Le dernier pack s'ouvre au-dessus de sa rangee, les autres
                  en dessous : le panneau reste entre les packs, en vue. */}
              {last && panel}
              <button
                type="button"
                aria-expanded={active}
                aria-controls={`pack-panel-${p.id}`}
                onClick={() => setOpen(active ? null : p.id)}
                className={`group relative block w-full text-left overflow-hidden focus-visible:outline-2 focus-visible:outline-blue transition-colors ${
                  active ? "bg-blue" : "bg-transparent"
                }`}
              >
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
              {!last && panel}
            </div>
          );
        })}
      </div>
    </div>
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
