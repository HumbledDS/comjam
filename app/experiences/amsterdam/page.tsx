import type { Metadata } from "next";
import { EditionExperience } from "../edition";

export const metadata: Metadata = {
  title: "Édition 01 Amsterdam · Retours d'expérience · Com'Jam",
  description:
    "Le Com'Jam Content Trip Édition 01 à Amsterdam vécu de l'intérieur : sessions photo, ateliers et moments partagés.",
};

export default function AmsterdamExperiencePage() {
  return (
    <EditionExperience eyebrow="Com'Jam Content Trip · Édition 01 Amsterdam" />
  );
}
