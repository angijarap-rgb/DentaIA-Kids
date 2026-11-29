import type { Metadata } from "next";
import LearnExperience from "@/features/kids/learn/LearnExperience";

export const metadata: Metadata = {
  title: "DentaIA Learn | Misiones educativas",
  description: "Misiones educativas de cuidado bucodental infantil con Denti. Experiencia de demostración.",
};

export default function LearnPage() { return <LearnExperience />; }
