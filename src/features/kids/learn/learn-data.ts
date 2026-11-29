export type LearnActivityId = "cepillado" | "muelas" | "recambio" | "dientes";
export type LearnActivity = { id: LearnActivityId; title: string; description: string; type: "timer" | "lesson" | "explorer" };

export const LEARN_PROFILE = { source: "demo" as const, alias: "Sofía", age: 8 };
export const ACTIVITIES: readonly LearnActivity[] = [
  { id: "cepillado", title: "Cepillado de 2 minutos", description: "Con Denti y una guía visual", type: "timer" },
  { id: "muelas", title: "Cepillado de muelas", description: "Practica con movimientos suaves", type: "timer" },
  { id: "recambio", title: "¿Por qué se caen los dientes?", description: "Recambio dental en 5 pasos", type: "lesson" },
  { id: "dientes", title: "Conoce tus dientes", description: "Toca cada pieza para aprender su nombre", type: "explorer" },
];

export const LESSON = [
  { title: "Los dientes de leche tienen una tarea", body: "Nos ayudan a comer, hablar y guardar espacio mientras crecemos." },
  { title: "Debajo crecen dientes nuevos", body: "Los dientes permanentes se forman poco a poco. Cada persona tiene su ritmo." },
  { title: "La raíz del diente de leche cambia", body: "Con el tiempo, su raíz se acorta y el diente empieza a moverse." },
  { title: "El diente de leche se desprende", body: "A veces se cae al comer o cepillarse. Si duele o sangra mucho, avisa a un adulto." },
  { title: "Cuidamos el diente nuevo", body: "Seguimos cepillando con suavidad y un adulto nos acompaña." },
] as const;

export function formatTime(seconds: number) { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`; }
