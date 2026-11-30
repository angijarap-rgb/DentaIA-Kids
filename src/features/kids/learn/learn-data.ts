export type LearnActivityId = "cepillado" | "muelas" | "recambio" | "dientes" | "alimentos" | "quiz";
export type LearnActivity = { id: LearnActivityId; title: string; description: string; type: "timer" | "lesson" | "explorer" | "food" | "quiz"; xp: number };

export const LEARN_PROFILE = { source: "demo" as const, alias: "Sofía", age: 8 };

export const ACTIVITIES: readonly LearnActivity[] = [
  { id: "muelas",     title: "Misión: muelas brillantes", description: "Cepilla con movimientos suaves · 2 minutos",     type: "timer",    xp: 25 },
  { id: "cepillado",  title: "Cepillado completo",        description: "Limpia todas las zonas con Denti · 2 minutos",   type: "timer",    xp: 30 },
  { id: "recambio",   title: "¿Por qué se caen los dientes?", description: "El recambio dental en 5 pasos",             type: "lesson",   xp: 20 },
  { id: "dientes",    title: "Conoce tus dientes",        description: "Toca cada pieza y aprende su nombre",            type: "explorer", xp: 20 },
  { id: "alimentos",  title: "¿Qué comen tus dientes?",   description: "Clasifica alimentos · amigos y enemigos dentales", type: "food",   xp: 35 },
  { id: "quiz",       title: "¿Cuánto sabes?",            description: "5 preguntas sobre salud dental · ¡A por los puntos!", type: "quiz", xp: 50 },
];

export const LESSON = [
  { title: "Los dientes de leche tienen una tarea", body: "Nos ayudan a comer, hablar y guardar espacio mientras crecemos." },
  { title: "Debajo crecen dientes nuevos", body: "Los dientes permanentes se forman poco a poco. Cada persona tiene su ritmo." },
  { title: "La raíz del diente de leche cambia", body: "Con el tiempo, su raíz se acorta y el diente empieza a moverse." },
  { title: "El diente de leche se desprende", body: "A veces se cae al comer o cepillarse. Si duele o sangra mucho, avisa a un adulto." },
  { title: "Cuidamos el diente nuevo", body: "Seguimos cepillando con suavidad y un adulto nos acompaña." },
] as const;

export type FoodItem = { id: string; name: string; emoji: string; isGood: boolean; hint: string };
export const FOOD_ITEMS: readonly FoodItem[] = [
  { id: "zanahoria",  name: "Zanahoria",       emoji: "🥕", isGood: true,  hint: "¡Perfecto! Los vegetales crocantes ayudan a limpiar los dientes al masticar." },
  { id: "leche",      name: "Leche",           emoji: "🥛", isGood: true,  hint: "¡Muy bien! El calcio en la leche fortalece el esmalte de tus dientes." },
  { id: "queso",      name: "Queso",           emoji: "🧀", isGood: true,  hint: "¡Excelente! El queso protege el esmalte y reduce la acidez en la boca." },
  { id: "agua",       name: "Agua",            emoji: "💧", isGood: true,  hint: "¡La mejor bebida! El agua limpia la boca y no tiene azúcar." },
  { id: "manzana",    name: "Manzana",         emoji: "🍎", isGood: true,  hint: "¡Bien! Las frutas son mejores que los dulces, aunque tienen azúcar natural." },
  { id: "caramelo",   name: "Caramelo",        emoji: "🍬", isGood: false, hint: "Los caramelos se pegan a los dientes y producen ácidos que forman caries." },
  { id: "refresco",   name: "Refresco",        emoji: "🥤", isGood: false, hint: "Las bebidas gaseosas atacan el esmalte con azúcar y ácido. Mejor agua." },
  { id: "galleta",    name: "Galleta dulce",   emoji: "🍪", isGood: false, hint: "Las galletas dulces se quedan entre los dientes y alimentan a las bacterias." },
  { id: "jugo",       name: "Jugo azucarado",  emoji: "🧃", isGood: false, hint: "El jugo de caja tiene mucha más azúcar de lo que parece. ¡Agua siempre gana!" },
  { id: "chocolate",  name: "Chocolate",       emoji: "🍫", isGood: false, hint: "El chocolate de leche tiene mucha azúcar. Cepíllate bien si lo comes." },
];

export type QuizQuestion = { id: string; question: string; options: string[]; correctIndex: number; explanation: string };
export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  { id: "q1", question: "¿Cuántas veces al día debes cepillarte los dientes?", options: ["1 vez", "2 veces", "3 veces", "Solo por las mañanas"], correctIndex: 2, explanation: "Lo ideal es cepillarte después de cada comida principal: desayuno, almuerzo y cena." },
  { id: "q2", question: "¿Qué hace el flúor en tus dientes?", options: ["Los hace más blancos", "Los fortalece contra las caries", "Los hace crecer más rápido", "Les da sabor"], correctIndex: 1, explanation: "El flúor refuerza el esmalte y lo protege de los ácidos que producen las bacterias." },
  { id: "q3", question: "¿Por cuánto tiempo debes cepillarte?", options: ["30 segundos", "1 minuto", "2 minutos", "5 minutos"], correctIndex: 2, explanation: "2 minutos es el tiempo recomendado para limpiar bien todas las superficies dentales." },
  { id: "q4", question: "¿Cuántos dientes temporales (de leche) tiene un niño?", options: ["16 dientes", "20 dientes", "24 dientes", "28 dientes"], correctIndex: 1, explanation: "Los niños tienen 20 dientes de leche: 10 arriba y 10 abajo." },
  { id: "q5", question: "¿Con qué frecuencia debes visitar al odontólogo?", options: ["Solo cuando duele", "Una vez al año", "Cada 6 meses", "Cada 2 años"], correctIndex: 2, explanation: "Las revisiones cada 6 meses permiten detectar problemas antes de que duelan." },
];

export function formatTime(seconds: number) { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`; }
