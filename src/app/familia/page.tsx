import { Alert, Badge } from "@/design-system/components";
import KidsBrand from "@/features/kids/KidsBrand";
import FamilyPortal from "@/features/kids/family/FamilyPortal";
import { getKidsSupabaseConfig } from "@/features/kids/family/config";
import styles from "@/features/kids/family/family.module.css";

export const metadata = { title: "Espacio familiar | DentaIA Kids" };
export const dynamic = "force-dynamic";

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ modo?: string }> }) {
  const { modo } = await searchParams;
  const configuration = getKidsSupabaseConfig(
    process.env.NEXT_PUBLIC_KIDS_SUPABASE_URL,
    process.env.NEXT_PUBLIC_KIDS_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );

  return (
    <main id="contenido" className={styles.page}>
      <header>
        <KidsBrand />
        <h1>Espacio familiar</h1>
        <Badge tone="warning">Pruebas con datos sintéticos</Badge>
      </header>
      {configuration
        ? <FamilyPortal {...configuration} registerInitially={modo === "registro"} />
        : <Alert title="Portal familiar sin configurar">Conecta el proyecto Supabase independiente de DentaIA Kids para habilitar el acceso.</Alert>}
    </main>
  );
}
