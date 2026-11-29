import Link from "next/link";
import styles from "./family.module.css";

export default function WorkspaceNav({ professional = false, hasProfile = false }: {
  professional?: boolean;
  hasProfile?: boolean;
}) {
  return <nav aria-label={professional ? "Portal odontológico" : "Portal familiar"}
    className={`${styles.sidebar} ${professional ? styles.clinicalSidebar : ""}`}>
    <a href="#perfiles">{professional ? "Perfiles compartidos" : "Perfiles infantiles"}</a>
    {!professional && hasProfile && <a href="#captura">Captura guiada</a>}
    {hasProfile && <a href="#historial">{professional ? "Revisiones" : "Historial"}</a>}
    {hasProfile && <a href="#odontograma">Odontograma</a>}
    {!professional && hasProfile && <a href="#permisos">Permisos</a>}
    <Link href="/privacidad">Privacidad</Link>
  </nav>;
}
