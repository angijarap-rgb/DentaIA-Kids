"use client";

import { Alert, Avatar, Badge, Card, Navigation, Tabs } from "@/design-system/components";
import { kidsDemoData } from "@/features/kids/demo-data";

export default function KidsPreview() {
  return <div className="kids-catalog kids-catalog-page kids-preview">
    <header>
      <Badge tone="warning">DEMOSTRACIÓN · DATOS SINTÉTICOS</Badge>
      <h1>Experiencias DentaIA Kids</h1>
      <p>Vista técnica navegable de la estructura Kids. Los perfiles y contenidos son ejemplos ficticios; no hay resultados clínicos, cuentas ni servicios conectados.</p>
      <Navigation label="Desarrollo Kids" links={[{ href: "/desarrollo/design-system", label: "Design System" }, { href: "/desarrollo/kids-preview", label: "Experiencias demo" }]} />
    </header>
    <Alert title="Modo demostración">Esta página funciona sin credenciales, backend ni datos personales.</Alert>
    <Tabs items={[
      { label: "Familia", content: <section aria-label="Vista familiar"><h2>{kidsDemoData.family.heading}</h2><div className="kids-catalog-grid">{kidsDemoData.family.children.map(child => <Card key={child.id}><div className="kids-catalog-stack"><Avatar name={child.label} /><Badge>Ejemplo ficticio</Badge></div><h3>{child.label}</h3><p>{child.ageGroup}</p><p>Tema educativo: {child.learningTopic}</p></Card>)}</div></section> },
      { label: "Niños", content: <section aria-label="Vista infantil" className="kids-catalog-kid"><h2>{kidsDemoData.learn.heading}</h2><div className="kids-catalog-grid">{kidsDemoData.learn.activities.map(activity => <Card key={activity}><Badge tone="success">Actividad educativa</Badge><h3>{activity}</h3><p>Contenido de demostración.</p></Card>)}</div></section> },
      { label: "Profesionales", content: <section aria-label="Vista profesional"><h2>{kidsDemoData.professional.heading}</h2><div className="kids-catalog-grid">{kidsDemoData.professional.nextSteps.map(step => <Card key={step}><Badge>Diseño preliminar</Badge><h3>{step}</h3><p>Sin expedientes ni datos clínicos.</p></Card>)}</div></section> },
      { label: "Planes", content: <section aria-label="Planes de demostración"><h2>Experiencias Free y Premium</h2><div className="kids-catalog-grid">{kidsDemoData.plans.map(plan => <Card key={plan.id}><Badge tone={plan.id === "premium" ? "warning" : "info"}>{plan.label}</Badge><p>{plan.description}</p></Card>)}</div></section> },
    ]} />
  </div>;
}
