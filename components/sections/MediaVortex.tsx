"use client";

import Image from "next/image";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/Label";

/**
 * Sapin de vie en tourbillon, theme Noel : sur fond bleu nuit, les medias
 * tournent en cone autour d'un grand sapin dessine au trait (guirlandes,
 * lumieres qui scintillent, etoile doree). Six etages : larges en bas,
 * serres au sommet, selon l'angle d'or de la phyllotaxie.
 *
 * Le tout vit sur une toile haute (200svh) qui glisse lentement vers le
 * haut pendant le scroll : la page descend en continu le long du sapin,
 * elle ne se fige jamais. Le titre est embarque en haut de la toile et
 * s'eloigne avec elle. La rotation tourne d'elle-meme et s'accelere avec
 * la vitesse du scroll.
 *
 * Avec prefers-reduced-motion : une grille statique, sans rail geant.
 */

export type VortexMedia = {
  src: string;
  video?: boolean;
  /** Affiche cet item seulement en desktop (allege le rendu mobile). */
  desktopOnly?: boolean;
};

const GOLDEN_ANGLE = 137.5;
const BASE_DEG_PER_S = 9; // rotation de croisiere (un tour en ~40 s)
const SCROLL_BOOST_DEG = 700; // degres ajoutes par unite de vitesse de scroll
const LEVELS = 6;

const GOLD = "#FFC93C";

function VortexItem({
  item,
  index,
  angle,
}: {
  item: VortexMedia;
  index: number;
  angle: MotionValue<number>;
}) {
  const baseAngle = index * GOLDEN_ANGLE;
  // Etage 0 (bas, large) -> 5 (sommet, serre), attribue en tourniquet :
  // chaque etage reste garni meme quand les items desktopOnly (en fin de
  // liste) sont caches sur mobile.
  const level = index % LEVELS;
  // Position sur la toile (svh) : base large a 185, sommet a 60, avec un
  // decalage regulier par index pour disperser les images d'un meme etage.
  const top = 185 - level * 25 + ((index % 3) - 1) * 5;
  const radius = 28 - level * 3 + (index % 2) * 2; // vw : cone resserre vers le haut

  const depth = (a: number) =>
    (Math.cos(((baseAngle + a) * Math.PI) / 180) + 1) / 2; // 0 (fond) .. 1 (devant)

  const x = useTransform(angle, (a) => {
    const rad = ((baseAngle + a) * Math.PI) / 180;
    return `${(Math.sin(rad) * radius).toFixed(2)}vw`;
  });
  // Arrondi a 4 decimales : garde le rendu serveur et client identiques
  // (sinon React signale un ecart d'hydratation sur la precision).
  const scale = useTransform(angle, (a) => Math.round((0.52 + depth(a) * 0.48) * 10000) / 10000);
  const opacity = useTransform(angle, (a) => Math.round((0.4 + depth(a) * 0.6) * 10000) / 10000);
  const zIndex = useTransform(angle, (a) => Math.round(depth(a) * 40));

  return (
    // Couche 1 : l'etage sur la toile (top) et la profondeur (zIndex).
    <motion.div
      className={`absolute ${item.desktopOnly ? "hidden sm:block" : ""}`}
      style={{ top: `${top}svh`, zIndex }}
    >
      {/* Couche 2 : eclosion a l'entree en vue. Les etages hauts, visibles
          sans scroller, eclosent en premier. */}
      <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0 }}
          transition={{
            duration: 0.8,
            // Les etages hauts, visibles sans scroller, eclosent en premier.
            delay: 0.15 + (LEVELS - 1 - level) * 0.1 + (index % 3) * 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {/* Couche 3 : le tourbillon (x, echelle, opacite de profondeur). */}
          <motion.figure
            style={{ x, scale, opacity }}
            className="relative w-[min(clamp(115px,21.6vw,288px),21.6svh)] aspect-[3/4] overflow-hidden shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] bg-blue"
          >
          {item.video ? (
            <video
              className="w-full h-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden
            >
              <source src={item.src} type="video/mp4" />
            </video>
          ) : (
            <Image
              src={item.src}
              alt=""
              fill
              sizes="200px"
              className="object-cover"
            />
          )}
        </motion.figure>
      </motion.div>
    </motion.div>
  );
}

/**
 * Sapin de Noel au trait : silhouette en zigzag, guirlandes, lumieres
 * dorees qui scintillent et etoile au sommet. Se dessine a l'entree en vue.
 */
function ChristmasTree() {
  const draw = {
    initial: { pathLength: 0 },
    whileInView: { pathLength: 1 },
  };
  const lights: Array<[number, number]> = [
    [78, 225], [128, 258], [58, 330], [146, 352], [92, 300],
    [38, 415], [112, 408], [162, 420], [72, 160], [118, 172],
  ];

  const smiles: Array<[number, number, number, number]> = [
    // x, y, largeur, delai
    [64, 206, 24, 0],
    [112, 248, 26, 0.4],
    [48, 336, 28, 0.8],
    [126, 376, 30, 1.2],
    [84, 432, 30, 1.6],
  ];

  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 200 600"
      className="absolute left-1/2 -translate-x-1/2 top-[34svh] h-[190svh] w-auto pointer-events-none"
      style={{ zIndex: 20 }}
      fill="none"
      stroke="rgba(245,239,228,0.55)"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Tronc */}
      <motion.path
        d="M 90 520 L 90 470 M 110 520 L 110 470"
        strokeWidth="3"
        {...draw}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
      />
      {/* Silhouette du sapin en zigzag (4 volees de branches) */}
      <motion.path
        d="M 100 92 L 146 178 L 124 172 L 162 268 L 136 260 L 178 368 L 148 358 L 186 470 L 14 470 L 52 358 L 22 368 L 64 260 L 38 268 L 76 172 L 54 178 Z"
        strokeWidth="2.5"
        {...draw}
        viewport={{ once: true }}
        transition={{ duration: 1.6, delay: 0.4, ease: "easeInOut" }}
      />
      {/* Guirlandes */}
      {[
        "M 70 200 Q 100 232 132 196",
        "M 54 296 Q 100 336 148 290",
        "M 40 398 Q 100 446 162 392",
      ].map((d, i) => (
        <motion.path
          key={d}
          d={d}
          strokeWidth="1.8"
          stroke={GOLD}
          opacity="0.7"
          {...draw}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 1.4 + i * 0.25 }}
        />
      ))}
      {/* Lumieres qui scintillent */}
      {lights.map(([cx, cy], i) => (
        <motion.circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="4"
          fill={GOLD}
          stroke="none"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: [0.25, 1, 0.25] }}
          viewport={{ once: true }}
          transition={{
            duration: 1.9,
            delay: 2 + (i % 5) * 0.35,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      {/* Sourires Com'Jam accroches aux branches */}
      {smiles.map(([x, y, w, delay]) => (
        <motion.image
          key={`${x}-${y}`}
          href="/brand/swoosh-cream.png"
          x={x}
          y={y}
          width={w}
          height={w * 0.35}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: [0.45, 0.95, 0.45] }}
          viewport={{ once: true }}
          transition={{
            duration: 2.6,
            delay: 1.8 + delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
      {/* Etoile au sommet */}
      <motion.path
        d="M 100 44 L 106 62 L 124 62 L 110 73 L 115 91 L 100 80 L 85 91 L 90 73 L 76 62 L 94 62 Z"
        fill={GOLD}
        stroke="none"
        initial={{ opacity: 0, scale: 0.4 }}
        whileInView={{ opacity: [0.75, 1, 0.75], scale: 1 }}
        viewport={{ once: true }}
        transition={{
          opacity: { duration: 2.4, delay: 2.2, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.7, delay: 2 },
        }}
        style={{ transformOrigin: "100px 67px" }}
      />
    </motion.svg>
  );
}

export function MediaVortex({
  id,
  eyebrow,
  title,
  desc,
  media,
}: {
  id?: string;
  eyebrow: string;
  title: React.ReactNode;
  desc?: string;
  media: readonly VortexMedia[];
}) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  // Les items du tourbillon sont rendus uniquement cote client : leurs
  // transforms calcules (sin/cos) ne peuvent pas correspondre exactement
  // entre le HTML serveur et l'hydratation (purement decoratif, sans
  // enjeu SEO).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  // La toile (230svh) glisse vers le haut doucement (environ 0,43 fois la
  // vitesse du scroll) : la page descend en continu le long du sapin, sans
  // jamais se figer. -56,52% = (230 - 100) / 230.
  const canvasY = useTransform(scrollYProgress, (p) => `${(-p * 56.52).toFixed(2)}%`);

  // Rotation : croisiere lente en continu, acceleree par la vitesse du
  // scroll (lissee par un ressort pour des relances douces).
  const angle = useMotionValue(0);
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 40, stiffness: 120 });
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const speed = BASE_DEG_PER_S + smoothVelocity.get() * SCROLL_BOOST_DEG;
    angle.set(angle.get() + (speed * delta) / 1000);
  });


  // Accessibilite / preference de mouvement : grille statique, pas de rail.
  if (reduce) {
    return (
      <section
        id={id}
        className="bg-blue-deep text-beige"
        style={{
          paddingLeft: "var(--pad)",
          paddingRight: "var(--pad)",
          paddingTop: "var(--gap)",
          paddingBottom: "var(--gap)",
        }}
      >
        <Label light>{eyebrow}</Label>
        <h2 className="display display-light mt-5 mb-4" style={{ fontSize: "clamp(32px, 4vw, 60px)" }}>
          {title}
        </h2>
        {desc && (
          <p className="text-[14px] font-light leading-[1.7] text-blue-pale mb-10 max-w-md">
            {desc}
          </p>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {media.map((m, i) => (
            <figure key={m.src + i} className="relative aspect-[3/4] overflow-hidden bg-blue">
              {m.video ? (
                <video className="w-full h-full object-cover" autoPlay muted loop playsInline aria-hidden>
                  <source src={m.src} type="video/mp4" />
                </video>
              ) : (
                <Image src={m.src} alt="" fill sizes="33vw" className="object-cover" />
              )}
            </figure>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id={id} ref={trackRef} className="relative bg-blue-deep" style={{ height: "400svh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* La toile haute : titre, sapin et medias y vivent ensemble (meme
            stacking context) et glissent d'un bloc pendant le scroll. */}
        <motion.div className="absolute inset-x-0 top-0 h-[230svh]" style={{ y: canvasY }}>
          {/* Titre en haut de la toile, hors de la zone des images */}
          <div
            className="absolute top-0 inset-x-0 z-50 pt-[96px] pb-5 text-center pointer-events-none"
            style={{ paddingLeft: "var(--pad)", paddingRight: "var(--pad)" }}
          >
            <div className="flex justify-center">
              <Label light>{eyebrow}</Label>
            </div>
            <h2
              className="display mt-4 title-shimmer"
              style={{ fontSize: "clamp(32px, 4vw, 60px)" }}
            >
              {title}
            </h2>
            {desc && (
              <p className="text-[14px] font-light leading-[1.65] text-blue-pale mt-3 max-w-md mx-auto">
                {desc}
              </p>
            )}
          </div>

          {/* Sapin de Noel au centre : les medias du fond passent derriere,
              ceux du premier plan devant. */}
          <ChristmasTree />

          {/* Le tourbillon en cone, reparti sur toute la hauteur de la toile */}
          <div className="absolute inset-0 flex justify-center">
            {mounted &&
              media.map((m, i) => (
                <VortexItem key={m.src + i} item={m} index={i} angle={angle} />
              ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
