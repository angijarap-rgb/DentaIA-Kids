import { Alert } from "@/design-system/components";
import KidsBrand from "@/features/kids/KidsBrand";
import FamilyPortal from "@/features/kids/family/FamilyPortal";
import { getKidsSupabaseConfig } from "@/features/kids/family/config";
import styles from "@/features/kids/family/family.module.css";

export const metadata = { title: "Espacio odontológico | DentaIA Kids" };
export const dynamic = "force-dynamic";

export default function ProfessionalKidsPage() {
  const configuration = getKidsSupabaseConfig(
    process.env.NEXT_PUBLIC_KIDS_SUPABASE_URL,
    process.env.NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  return <main id="contenido" className={`${styles.page} ${styles.professionalPage}`}>
    <header>
      <KidsBrand />
      <h1>Espacio odontológico</h1>
    </header>
    {configuration
      ? <FamilyPortal {...configuration} professional />
      : <Alert title="Portal odontológico sin configurar">Conecta el proyecto Supabase independiente de DentaIA Kids para habilitar el acceso.</Alert>}
  </main>;
}
