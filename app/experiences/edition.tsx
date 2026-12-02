import Image from "next/image";
import Link from "next/link";
import { contentTrip } from "@/lib/copy";
import { Reveal } from "@/components/ui/Reveal";
import { Label } from "@/components/ui/Label";
import { CTA } from "@/components/sections/CTA";
import { Pattern } from "@/components/brand/Pattern";
import { MediaVortex, type VortexMedia } from "@/components/sections/MediaVortex";
import { EditionStory, type StoryStep } from "@/components/sections/EditionStory";

/**
 * Gabarit partage des pages d'edition (Amsterdam, Lanzarote).
 *
 * PAGE DE TEST : le tourbillon tourne pour l'instant avec les medias de
 * l'Edition 01 (Amsterdam) pour les deux editions, en attendant les photos
 * et videos de Lanzarote (page Instagram comjamagency). Une fois les medias
 * fournis, les traiter dans public/media/content-trip/ et donner a chaque
 * edition sa propre liste.
 */
const vortexMedia: VortexMedia[] = [
  ...contentTrip.gallery.photos.map((p) => ({ src: p.thumb })),
  { src: contentTrip.gallery.videos[0], video: true },
  { src: "/media/content-trip/villa-thumb.jpg" },
  { src: contentTrip.gallery.videos[1], video: true },
  // Reprises pour garnir les six etages du sapin en desktop. Cachees en
  // mobile pour garder un tourbillon aere.
  ...contentTrip.gallery.photos.slice(0, 5).map((p) => ({ src: p.thumb, desktopOnly: true })),
];

/** Retours a venir : ajouter ici les prochains projets. */
const upcoming = [
  {
    name: "Com'Jam Content Trip",
    edition: "Édition 02 · Lanzarote",
    note: "Les images arrivent très bientôt.",
    image: "/media/content-trip/villa-thumb.jpg",
    href: "/experiences/lanzarote",
  },
];

export function EditionExperience({
  eyebrow,
  vortexDesc,
  storyEyebrow,
  storyIntro,
  story,
  showUpcoming = true,
}: {
  eyebrow: string;
  vortexDesc?: string;
  storyEyebrow: string;
  storyIntro?: string;
  story: StoryStep[];
  /** La page Lanzarote masque la carte "A venir" qui pointerait vers elle-meme. */
  showUpcoming?: boolean;
}) {
  return (
    <>
      {/* ============ ARBRE DE VIE, EN OUVERTURE ============ */}
      <MediaVortex
        id="experience"
        eyebrow={eyebrow}
        title={
          <>
            L&apos;expérience <em>en images.</em>
          </>
        }
        desc={vortexDesc ?? contentTrip.gallery.desc}
        media={vortexMedia}
      />

      {/* ============ ENTETE, APRES L'ARBRE ============ */}
      <section
        className="bg-beige relative overflow-hidden"
        style={{
          paddingLeft: "var(--pad)",
          paddingRight: "var(--pad)",
          paddingTop: "var(--gap)",
          paddingBottom: "var(--gap)",
        }}
      >
        <Pattern variant="blue" opacity={0.04} />
        <Reveal>
          <div className="relative max-w-3xl">
            <Label>Com&apos;Jam</Label>
            <h1
              className="display mt-5 mb-6"
              style={{ fontSize: "clamp(40px, 5vw, 80px)" }}
            >
              Retours <em>d&apos;expérience.</em>
            </h1>
            <p className="text-[15px] font-light leading-[1.85] text-blue-mid max-w-xl">
              Les projets Com&apos;Jam vécus de l&apos;intérieur : les images,
              les coulisses et les moments partagés du Content Trip et des
              créations de l&apos;agence.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ============ LE DÉROULÉ DE L'ÉVÉNEMENT ============ */}
      <EditionStory
        eyebrow={storyEyebrow}
        title={
          <>
            Le <em>déroulé.</em>
          </>
        }
        intro={storyIntro}
        steps={story}
      />

      {/* ============ RETOURS À VENIR ============ */}
      {showUpcoming && (
      <section
        className="bg-beige border-t border-beige-mid"
        style={{
          paddingLeft: "var(--pad)",
          paddingRight: "var(--pad)",
          paddingTop: "var(--gap)",
          paddingBottom: "var(--gap)",
        }}
      >
        <Reveal>
          <Label>À venir</Label>
          <h2
            className="display mt-5 mb-12"
            style={{ fontSize: "clamp(28px, 3.5vw, 48px)" }}
          >
            Les prochains <em>retours.</em>
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcoming.map((u) => (
            <Reveal key={u.edition}>
              <Link
                href={u.href}
                className="group grid grid-cols-[140px_1fr] sm:grid-cols-[180px_1fr] items-stretch bg-paper border border-beige-mid overflow-hidden transition-all hover:-translate-y-1 hover:shadow-[0_24px_50px_-25px_rgba(13,32,53,0.35)]"
              >
                <div className="relative overflow-hidden">
                  <Image
                    src={u.image}
                    alt=""
                    fill
                    sizes="180px"
                    className="object-cover grayscale transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 sm:p-8">
                  <div className="text-[10px] font-medium tracking-[2.5px] uppercase text-blue-light mb-2">
                    {u.name}
                  </div>
                  <div className="font-display text-[22px] font-normal text-blue leading-tight mb-2">
                    {u.edition}
                  </div>
                  <p className="text-[12.5px] font-light text-text-light leading-[1.6]">
                    {u.note}
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      <CTA
        eyebrow="Et vous ?"
        title="Envie de vivre la prochaine expérience ?"
        desc="Content Trip, shootings, accompagnement : écrivez-nous et construisons la suite ensemble."
        primary={{ href: "/contact", label: "Nous contacter" }}
        secondary={{ href: "/content-trip", label: "Découvrir le Content Trip" }}
      />
    </>
  );
}
