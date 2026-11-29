"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Encabezado from "./Encabezado";
import Pie from "./Pie";
import EstelaAgua from "./EstelaAgua";

export default function PublicShell({ children }: { children: ReactNode }) {
  const kidsLanding = usePathname() === "/";
  if (kidsLanding) return <div className="public-site">{children}</div>;
  return <div className="public-site">
    <Encabezado />
    <main id="contenido" tabIndex={-1}>{children}</main>
    <Pie />
    <EstelaAgua />
  </div>;
}
