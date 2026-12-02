"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Label } from "@/components/ui/Label";

/**
 * Le deroule d'une edition, sous le sapin : un fil dore qui se dessine au
 * scroll, et les chapitres de l'evenement qui se revelent en alternance,
 * avec photo inclinee quand on en a une.
 */

export type StoryStep = {
  title: string;
  desc: string;
  image?: string;
};

const GOLD = "#FFC93C";

export function EditionStory({
  eyebrow,
  title,
  intro,
  steps,
}: {
  eyebrow: string;
  title: React.ReactNode;
  intro?: string;
  steps: StoryStep[];
}) {
  const reduce = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 0.85", "end 0.45"],
  });
  const lineScale = useSpring(scrollYProgress, { damping: 30, stiffness: 90 });

  return (
    <section
      className="bg-blue-deep text-beige relative overflow-hidden"
      style={{
        paddingLeft: "var(--pad)",
        paddingRight: "var(--pad)",
        paddingTop: "var(--gap)",
        paddingBottom: "var(--gap)",
      }}
    >
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center mb-16 sm:mb-20"
        >
          <div className="flex justify-center">
            <Label light>{eyebrow}</Label>
          </div>
          <h2
            className="display display-light mt-5"
            style={{ fontSize: "clamp(30px, 3.8vw, 56px)" }}
          >
            {title}
          </h2>
          {intro && (
            <p className="text-[14px] font-light leading-[1.7] text-blue-pale mt-4 max-w-xl mx-auto">
              {intro}
            </p>
          )}
        </motion.div>

        {/* Le fil de l'evenement */}
        <div ref={railRef} className="relative">
          {/* Fil dore qui se dessine au scroll */}
          <div
            aria-hidden
            className="absolute top-0 bottom-0 left-[17px] sm:left-1/2 w-px bg-blue-pale/15"
          />
          <motion.div
            aria-hidden
            className="absolute top-0 bottom-0 left-[17px] sm:left-1/2 w-px origin-top"
            style={{
              backgroundColor: GOLD,
              opacity: 0.75,
              scaleY: reduce ? 1 : lineScale,
            }}
          />

          <ol className="flex flex-col gap-16 sm:gap-24">
            {steps.map((step, i) => {
              const left = i % 2 === 0;
              return (
                <li key={step.title} className="relative">
                  {/* Pastille sur le fil */}
                  <motion.span
                    aria-hidden
                    className="absolute left-[17px] sm:left-1/2 top-2 w-[11px] h-[11px] -translate-x-1/2 rounded-full border"
                    style={{ borderColor: GOLD, backgroundColor: "#0d2035" }}
                    initial={reduce ? false : { scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 1 }}
                    transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 36, x: 0 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className={`pl-12 sm:pl-0 sm:w-[calc(50%-44px)] ${
                      left ? "sm:mr-auto sm:text-right" : "sm:ml-auto"
                    }`}
                  >
                    <div
                      className="font-display italic text-[15px] mb-2"
                      style={{ color: GOLD }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <h3
                      className="display display-light mb-3"
                      style={{ fontSize: "clamp(22px, 2.6vw, 36px)" }}
                    >
                      {step.title}
                    </h3>
                    <p className="text-[13.5px] font-light leading-[1.75] text-blue-pale">
                      {step.desc}
                    </p>
                    {step.image && (
                      <motion.figure
                        initial={reduce ? false : { opacity: 0, rotate: left ? -4 : 4, y: 20 }}
                        whileInView={{ opacity: 1, rotate: left ? -2 : 2, y: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className={`relative mt-6 w-[200px] sm:w-[230px] aspect-[4/3] overflow-hidden shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] ${
                          left ? "sm:ml-auto" : ""
                        }`}
                      >
                        <Image
                          src={step.image}
                          alt=""
                          fill
                          sizes="230px"
                          className="object-cover"
                        />
                      </motion.figure>
                    )}
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
