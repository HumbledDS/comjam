import type { Metadata } from "next";
import { EditionExperience } from "../edition";

export const metadata: Metadata = {
  title: "Édition 01 Amsterdam · Retours d'expérience · Com'Jam",
  description:
    "Le Com'Jam Content Trip Édition 01 à Amsterdam vécu de l'intérieur : sessions photo, ateliers et moments partagés.",
};

/**
 * Deroule de l'Edition 01 : texte de travail a faire valider par Jamila,
 * reste volontairement au niveau de ce que la galerie raconte (sessions
 * photo, ateliers, moments partages).
 */
const story = [
  {
    title: "Les sessions photo",
    desc: "Des shootings guidés tout au long du séjour : direction artistique, accompagnement des poses et confiance devant la caméra.",
    image: "/media/content-trip/amsterdam-2-thumb.jpg",
  },
  {
    title: "Les ateliers",
    desc: "Des ateliers de création de contenu pour progresser ensemble, échanger et repartir avec des réflexes concrets.",
    image: "/media/content-trip/amsterdam-5-thumb.jpg",
  },
  {
    title: "Les moments partagés",
    desc: "Une expérience humaine avant tout : des moments de groupe qui se retrouvent dans chacune des images de cette édition.",
    image: "/media/content-trip/amsterdam-7-thumb.jpg",
  },
];

export default function AmsterdamExperiencePage() {
  return (
    <EditionExperience
      eyebrow="Com'Jam Content Trip · Édition 01 Amsterdam"
      storyEyebrow="Édition 01 · Amsterdam"
      storyIntro="Comment s'est vécue la première édition du Content Trip."
      story={story}
    />
  );
}
