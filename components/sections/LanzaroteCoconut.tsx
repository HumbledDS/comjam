"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

/**
 * Cocotier scintillant en haut a gauche du hero de l'accueil : dessine au
 * trait vert, entoure d'un anneau au contour brillant qui pulse, halo qui
 * clignote et etincelles dorees en decale. Mene a la page des retours
 * d'experience (Lanzarote).
 */
export function LanzaroteCoconut() {
  const reduce = useReducedMotion();

  const sparkles: Array<[number, number, number, number]> = [
    // x, y, taille, delai
    [42, 112, 7, 0],
    [168, 92, 6, 0.5],
    [152, 250, 7, 1],
    [28, 212, 5, 1.5],
    [180, 178, 5, 0.8],
    [100, 54, 8, 0.2],
    [58, 302, 6, 1.9],
  ];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="absolute z-20 top-[92px] sm:top-[104px]"
      style={{ right: "var(--pad)" }}
    >
      <Link
        href="/experiences"
        aria-label="Retour d'expérience Lanzarote : voir les images des projets Com'Jam"
        title="Retour d'expérience Lanzarote"
        className="group block relative p-4"
      >
        <div className="relative">
          {/* Anneau au contour brillant, cale sur le cocotier seul */}
          <motion.span
            aria-hidden
            className="absolute -inset-2 rounded-full border-2 border-[#2ECC71]/60"
            animate={
              reduce
                ? undefined
                : {
                    boxShadow: [
                      "0 0 12px 2px rgba(46,204,113,0.35), inset 0 0 10px rgba(46,204,113,0.2)",
                      "0 0 32px 9px rgba(46,204,113,0.8), inset 0 0 20px rgba(46,204,113,0.45)",
                      "0 0 12px 2px rgba(46,204,113,0.35), inset 0 0 10px rgba(46,204,113,0.2)",
                    ],
                    scale: [1, 1.05, 1],
                  }
            }
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
        <svg
          viewBox="0 0 200 360"
          className="coconut-blink relative h-[124px] sm:h-[160px] w-auto"
          fill="none"
          stroke="#2ECC71"
          strokeLinecap="round"
          aria-hidden
        >
          {/* Tronc */}
          <g strokeWidth="6">
            <path d="M 92 350 C 88 292 98 242 97 198" />
            <path d="M 114 350 C 114 292 106 242 104 198" />
            <path d="M 93 320 Q 101 315 110 320" strokeWidth="3.5" />
            <path d="M 94 285 Q 102 280 109 285" strokeWidth="3.5" />
            <path d="M 95 250 Q 102 245 108 250" strokeWidth="3.5" />
          </g>
          {/* Palmes */}
          <g strokeWidth="6">
            <path d="M 100 190 Q 152 152 188 186" />
            <path d="M 100 190 Q 152 186 176 232" />
            <path d="M 100 190 Q 48 152 12 186" />
            <path d="M 100 190 Q 48 186 24 232" />
            <path d="M 100 190 Q 124 122 158 116" />
            <path d="M 100 190 Q 76 122 42 116" />
            <path d="M 100 190 Q 102 112 116 96" />
          </g>
          {/* Noix de coco */}
          <g strokeWidth="4.5">
            <circle cx="91" cy="203" r="7" />
            <circle cx="109" cy="205" r="7" />
            <circle cx="100" cy="215" r="6" />
          </g>
          {/* Etincelles dorees en decale */}
          {sparkles.map(([x, y, s, delay]) => (
            <motion.path
              key={`${x}-${y}`}
              d={`M ${x} ${y - s} L ${x + s * 0.35} ${y - s * 0.35} L ${x + s} ${y} L ${x + s * 0.35} ${y + s * 0.35} L ${x} ${y + s} L ${x - s * 0.35} ${y + s * 0.35} L ${x - s} ${y} L ${x - s * 0.35} ${y - s * 0.35} Z`}
              fill="#FFC93C"
              stroke="none"
              initial={{ opacity: 0 }}
              animate={reduce ? { opacity: 0.8 } : { opacity: [0.1, 1, 0.1], scale: [0.7, 1.2, 0.7] }}
              transition={{ duration: 1.7, delay: 1.3 + delay, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            />
          ))}
        </svg>
        </div>
        {/* Libelle au survol */}
        <span className="block mt-2 text-center text-[9px] font-medium tracking-[2px] uppercase text-beige opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Retour d&apos;expérience
        </span>
      </Link>
    </motion.div>
  );
}
