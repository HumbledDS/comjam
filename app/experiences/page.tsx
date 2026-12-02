import type { Metadata } from "next";
import { ExperienceChooser } from "@/components/sections/ExperienceChooser";

export const metadata: Metadata = {
  title: "Retours d'expérience · Com'Jam",
  description:
    "Les projets Com'Jam vécus de l'intérieur : choisissez votre édition du Content Trip, Amsterdam ou Lanzarote.",
};

export default function ExperiencesPage() {
  return <ExperienceChooser />;
}
