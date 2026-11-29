/** Datos sintéticos para revisar la fundación frontend. Nunca son datos clínicos. */
export type DemoChild = {
  id: "demo-child-a" | "demo-child-b";
  label: string;
  ageGroup: "6–8 años" | "9–12 años";
  learningTopic: string;
};

export type KidsDemoData = {
  source: "demo";
  family: { heading: string; children: readonly DemoChild[] };
  learn: { heading: string; activities: readonly string[] };
  professional: { heading: string; nextSteps: readonly string[] };
  plans: readonly { id: "free" | "premium"; label: string; description: string }[];
};

export const kidsDemoData = {
  source: "demo",
  family: {
    heading: "Espacio familiar",
    children: [
      { id: "demo-child-a", label: "Perfil infantil A", ageGroup: "6–8 años", learningTopic: "Cepillado diario" },
      { id: "demo-child-b", label: "Perfil infantil B", ageGroup: "9–12 años", learningTopic: "Cuidado de encías" },
    ],
  },
  learn: {
    heading: "Aprender con Denti",
    activities: ["Conocer los dientes", "Practicar una rutina de cepillado", "Preparar preguntas para la visita odontológica"],
  },
  professional: {
    heading: "Espacio profesional",
    nextSteps: ["Explorar el diseño del panel", "Revisar el flujo de autorización", "Preparar contenidos educativos"],
  },
  plans: [
    { id: "free", label: "Free", description: "Base educativa de demostración" },
    { id: "premium", label: "Premium", description: "Vista preliminar; no hay pagos ni suscripción activa" },
  ],
} as const satisfies KidsDemoData;
