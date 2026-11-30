import Link from "next/link";
import { redirect } from "next/navigation";
import "@/design-system/tokens.css";

const destinations: Record<string, string> = {
  ingresar: "Ingreso Kids", "registro-familiar": "Registro familiar", "acceso-profesional": "Acceso profesional",
  "portal-familiar": "Portal familiar", "espacio-infantil": "Espacio infantil", "portal-profesional": "Portal profesional",
  "denti-educativo": "Denti educativo", "plan-premium": "Plan Premium", "comparar-planes": "Comparación de planes", terminos: "Términos Kids",
};

export default async function KidsDemo({ searchParams }: { searchParams: Promise<{ destino?: string }> }) {
  const { destino } = await searchParams;
  if (destino === "espacio-infantil" || destino === "denti-educativo") redirect("/kids/learn");
  const title = destinations[destino ?? ""] ?? "Experiencia Kids";
  return <main id="contenido" style={{ minHeight: "100dvh", display: "grid", placeContent: "center", padding: 24, background: "var(--kids-bg-canvas)", color: "var(--kids-text-primary)", fontFamily: "var(--kids-font-ui)" }}>
    <div style={{ maxWidth: 560, padding: 36, borderRadius: 20, background: "#fff", border: "1px solid var(--kids-border-default)" }}>
      <p style={{ color: "var(--kids-action-primary)", fontSize: 12, fontWeight: 800, letterSpacing: ".12em" }}>DEMOSTRACIÓN · PRÓXIMOS PR</p>
      <h1 style={{ fontSize: 36 }}>{title}</h1>
      <p>Esta experiencia aún no está conectada. El recorrido completo llegará en próximos PR de DentaIA Kids.</p>
      <p>No se guardan datos ni se contactan servicios externos desde esta vista.</p>
      <Link href="/" style={{ display: "inline-block", marginTop: 12, padding: "12px 18px", borderRadius: 8, color: "#fff", background: "var(--kids-action-primary)", textDecoration: "none" }}>Volver a la landing</Link>
    </div>
  </main>;
}
