import type { Metadata } from "next";
import { EditionExperience } from "../edition";

export const metadata: Metadata = {
  title: "Édition 02 Lanzarote · Retours d'expérience · Com'Jam",
  description:
    "Le Com'Jam Content Trip Édition 02 à Lanzarote : les images arrivent très bientôt, aperçu avec les médias de l'Édition 01.",
};

export default function LanzaroteExperiencePage() {
  return (
    <EditionExperience
      eyebrow="Com'Jam Content Trip · Édition 02 Lanzarote"
      vortexDesc="Les images de Lanzarote arrivent très bientôt : en attendant, un aperçu avec celles de l'Édition 01."
    />
  );
}
