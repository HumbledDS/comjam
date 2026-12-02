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
 * tournent en cone autour d'un sapin dessine au trait (guirlandes, lumieres
 * qui scintillent, etoile doree). Six etages : larges en bas, serres au
 * sommet, selon l'angle d'or de la phyllotaxie.
 *
 * Tout est visible des l'arrivee (eclosion temporelle a l'entree en vue,
 * pas besoin de scroller pour l'apercu). La rotation tourne d'elle-meme et
 * s'accelere avec la vitesse du scroll. Le texte vit dans une bande haute,
 * hors de la zone des images.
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
  count,
  angle,
  progress,
}: {
  item: VortexMedia;
  index: number;
  count: number;
  angle: MotionValue<number>;
  progress: MotionValue<number>;
}) {
  const baseAngle = index * GOLDEN_ANGLE;
  // Etage 0 (bas, large) -> 5 (sommet, serre) : le cone du sapin.
  const level = Math.min(Math.floor((index * LEVELS) / count), LEVELS - 1);
  const levelY = 28 - level * 9; // vh : +28 (bas) -> -17 (haut)
  const radius = 28 - level * 3; // vw : 28 (bas) -> 13 (haut), cone resserre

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
  // Etage + derive au scroll, replies dans la meme couche : un transform
  // sur un conteneur parent creerait un stacking context qui isolerait les
  // zIndex des items de celui du sapin.
  const y = useTransform(progress, (p) => `${(levelY - 3 + p * 11).toFixed(2)}vh`);

  return (
    // Couche 1 : l'etage (y + derive) et la profondeur (zIndex) entre items.
    <motion.div
      className={`absolute ${item.desktopOnly ? "hidden sm:block" : ""}`}
      style={{ y, zIndex }}
    >
      {/* Couche 2 : eclosion a l'entree en vue, sans toucher a l'etage. */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0 }}
        transition={{ duration: 0.8, delay: 0.15 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Couche 3 : le tourbillon (x, echelle, opacite de profondeur). */}
        <motion.figure
          style={{ x, scale, opacity }}
          className="relative w-[clamp(84px,16vw,200px)] aspect-[3/4] overflow-hidden shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] bg-blue"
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
      className="absolute left-1/2 -translate-x-1/2 bottom-[2vh] h-[66vh] sm:h-[72vh] w-auto pointer-events-none"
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
    <section id={id} ref={trackRef} className="relative bg-blue-deep" style={{ height: "240vh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Bande de texte en haut, hors de la zone des images */}
        <div
          className="absolute top-0 inset-x-0 z-50 pt-[96px] pb-5 text-center pointer-events-none bg-gradient-to-b from-blue-deep via-blue-deep/90 to-transparent"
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

        {/* Le tourbillon en cone, sous la bande de texte */}
        <div className="absolute inset-0 flex items-center justify-center" style={{ top: "16vh" }}>
          {mounted &&
            media.map((m, i) => (
              <VortexItem
                key={m.src + i}
                item={m}
                index={i}
                count={media.length}
                angle={angle}
                progress={scrollYProgress}
              />
            ))}
        </div>
      </div>
    </section>
  );
}
