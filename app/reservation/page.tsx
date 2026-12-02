import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { packs, contentTrip } from "@/lib/copy";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/Label";
import { FloatingShots, ReservationClient } from "./client";

export const metadata: Metadata = {
  title: "Réserver un shooting · Com'Jam",
  description:
    "Réservez votre shooting photo Com'Jam en ligne. Pack Flash, Signature, Duo ou Réel+ Vidéo. Calendrier en direct, paiement sécurisé.",
};

export default function ReservationPage() {
  return (
    <>
      <section
        className="bg-beige pt-[160px] relative overflow-hidden"
        style={{
          paddingLeft: "var(--pad)",
          paddingRight: "var(--pad)",
          paddingBottom: "calc(var(--gap) * 0.6)",
        }}
      >
        {/* Photos qui flottent autour du titre (desktop) */}
        <FloatingShots />
        <Reveal>
          <div className="max-w-3xl relative">
            <Label>Réservation</Label>
            <h1
              className="display mt-5 mb-6"
              style={{ fontSize: "clamp(40px, 5vw, 76px)" }}
            >
              Réservez votre<br /><em>shooting</em>
            </h1>
            <p className="text-[15px] font-light leading-[1.85] text-blue-mid max-w-2xl">
              Choisissez votre pack, sélectionnez un créneau, réglez votre acompte
              et nous nous occupons du reste. Vous recevez une confirmation avec
              toutes les informations pratiques et importantes.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Bandeau géant : les noms des packs en lettres creuses qui défilent */}
      <div className="bg-beige overflow-hidden py-2" aria-hidden>
        <div
          data-marquee
          className="flex items-baseline gap-10 select-none"
          style={{
            width: "max-content",
            willChange: "transform",
            animationName: "scroll-left",
            animationDuration: "40s",
            animationTimingFunction: "linear",
            animationIterationCount: "infinite",
          }}
        >
          {[0, 1].map((half) => (
            <span key={half} className="flex items-baseline gap-10 pr-10">
              {["Flash", "Signature", "Duo", "Réel+"].map((n) => (
                <span
                  key={n}
                  className="display whitespace-nowrap leading-none"
                  style={{
                    fontSize: "clamp(64px, 11vw, 150px)",
                    color: "transparent",
                    WebkitTextStroke: "1.5px rgba(27,58,92,0.5)",
                  }}
                >
                  {n}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section
        className="bg-beige"
        style={{
          paddingLeft: "var(--pad)",
          paddingRight: "var(--pad)",
          paddingBottom: "var(--gap)",
        }}
      >
        <Suspense fallback={<div className="h-[400px] mt-14" />}>
          <ReservationClient packs={packs} />
        </Suspense>

        {/* Content Trip — candidature, pas de créneau calendrier */}
        <Reveal className="mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,420px)_1fr] items-stretch bg-blue overflow-hidden">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[300px]">
              <Image
                src={contentTrip.villaImage}
                alt="Villa du Com'Jam Content Trip à Lanzarote"
                fill
                sizes="(max-width: 1024px) 100vw, 420px"
                className={`object-cover ${contentTrip.editionOver ? "grayscale" : ""}`}
              />
              <div className="absolute top-5 left-5 text-[10px] font-medium tracking-[3px] uppercase text-beige bg-blue/60 backdrop-blur-sm px-3 py-1.5">
                {contentTrip.editionOver ? contentTrip.editionOverLabel : "Voyage créatif"}
              </div>
            </div>
            <div className="p-9 lg:p-12 text-beige flex flex-col justify-between gap-8">
              <div>
                <div className="text-[10px] font-medium tracking-[3px] uppercase text-blue-light mb-3">
                  {contentTrip.name}{contentTrip.editionOver ? "" : " · Sur candidature"}
                </div>
                <h2
                  className="display display-light mb-4"
                  style={{ fontSize: "clamp(28px, 3vw, 44px)" }}
                >
                  Édition 02 · <em>Lanzarote.</em>
                </h2>
                <div className="text-[12px] font-medium tracking-[2px] uppercase text-blue-pale/90 mb-5">
                  {contentTrip.date} · 6 participantes
                </div>
                <p className="text-[14px] font-light leading-[1.8] text-blue-pale max-w-xl">
                  {contentTrip.heroDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <div className="text-[10px] font-medium tracking-[2.5px] uppercase text-blue-pale mb-2">
                    {contentTrip.editionOver ? contentTrip.editionOverLabel : "Sur candidature"}
                  </div>
                  <div className={`font-display text-[26px] font-light leading-tight ${contentTrip.editionOver ? "text-blue-pale/70 line-through" : "text-beige"}`}>
                    6 places seulement
                  </div>
                  {contentTrip.editionOver && (
                    <div className="text-[12px] font-light text-blue-pale mt-2">
                      {contentTrip.editionOverNote}
                    </div>
                  )}
                </div>
                <Link href="/content-trip" className="btn btn-light whitespace-nowrap">
                  {contentTrip.editionOver ? "Revoir l'édition" : "Découvrir"}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
