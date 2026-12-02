import type { Metadata } from "next";
import { EditionExperience } from "../edition";

export const metadata: Metadata = {
  title: "Édition 02 Lanzarote · Retours d'expérience · Com'Jam",
  description:
    "Le Com'Jam Content Trip Édition 02 à Lanzarote : les images arrivent très bientôt, aperçu avec les médias de l'Édition 01.",
};

/** Deroule de l'Edition 02, appuye sur le programme publie du Content Trip. */
const story = [
  {
    title: "L'arrivée à la villa",
    desc: "Du 7 au 11 octobre 2026 : quatre nuits dans une villa privatisée à Lanzarote, avec un groupe volontairement limité à six participantes.",
    image: "/media/content-trip/villa-thumb.jpg",
  },
  {
    title: "Les sessions photo et vidéo",
    desc: "Toutes les sessions photo et vidéo incluses, avec un accompagnement personnalisé : poses, direction artistique et confiance devant la caméra.",
  },
  {
    title: "Les formations et ateliers",
    desc: "Storytelling, personal branding, montage vidéo et retouche photo, algorithmes : des ateliers pour progresser durablement.",
  },
  {
    title: "Le retour",
    desc: "Repartir avec des centaines de contenus photo et vidéo, des compétences et une vision claire de son image.",
  },
];

export default function LanzaroteExperiencePage() {
  return (
    <EditionExperience
      eyebrow="Com'Jam Content Trip · Édition 02 Lanzarote"
      vortexDesc="Les images de Lanzarote arrivent très bientôt : en attendant, un aperçu avec celles de l'Édition 01."
      storyEyebrow="Édition 02 · Lanzarote"
      storyIntro="Ce que les participantes ont vécu pendant ces cinq jours."
      story={story}
      showUpcoming={false}
    />
  );
}
