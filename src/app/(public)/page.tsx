import type { Metadata } from "next";
import LandingKids from "@/features/kids/LandingKids";

export const metadata: Metadata = {
  title: "DentaIA Kids | Cuidamos sus sonrisas mientras crecen",
  description: "Una experiencia educativa de salud bucodental infantil para familias, niños y profesionales odontológicos.",
};

export default function Home() { return <LandingKids />; }
