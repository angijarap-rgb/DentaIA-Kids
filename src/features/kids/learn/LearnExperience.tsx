"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DENTITIONS, toothName } from "../dental-model";
import { ACTIVITIES, FOOD_ITEMS, LEARN_PROFILE, LESSON, QUIZ_QUESTIONS, formatTime, type LearnActivityId } from "./learn-data";
import "@/design-system/tokens.css";
import "./learn.css";

type Screen = "home" | "timer" | "complete" | "lesson" | "explorer" | "food" | "quiz";
const duration = 120;

function Denti({ size = "large" }: { size?: "large" | "small" }) {
  return <svg className={`learn-denti learn-denti-${size}`} viewBox="0 0 130 160" role="img" aria-label="Denti, la mascota dental"><path d="M27 21C12 30 13 62 28 84c8 12 4 57 21 59 13 2 13-33 17-41 6 9 5 43 18 41 17-2 13-47 21-59 15-22 16-54 1-63-11-7-25-3-40 3-14-6-28-10-39-3Z" fill="#fff" stroke="#087f8c" strokeWidth="7" strokeLinejoin="round"/><circle cx="48" cy="62" r="5" fill="#102a43"/><circle cx="82" cy="62" r="5" fill="#102a43"/><circle cx="46" cy="77" r="6" fill="#f9d5cf"/><circle cx="85" cy="77" r="6" fill="#f9d5cf"/><path d="M56 78q10 12 20 0" stroke="#102a43" strokeWidth="5" strokeLinecap="round" fill="none"/></svg>;
}

export default function LearnExperience() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>("home");
  const [activity, setActivity] = useState<LearnActivityId>("muelas");
  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(false);
  const [lessonStep, setLessonStep] = useState(0);
  const [selectedTooth, setSelectedTooth] = useState("54");
  const [completed, setCompleted] = useState<Set<LearnActivityId>>(() => new Set());
  const [foodIndex, setFoodIndex] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (screen !== "timer" || !running) return;
    const deadline = Date.now() + remaining * 1000;
    const tick = () => {
      if (document.hidden) return;
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) setRunning(false);
    };
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
    // El reloj solo se reinicia al entrar, pausar o reanudar, no en cada tick.
  }, [screen, running]);

  useEffect(() => () => { if (holdTimer.current) clearTimeout(holdTimer.current); }, []);
  const startHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    setHolding(true);
    holdTimer.current = setTimeout(() => router.push("/"), 1000);
  };
  const stopHold = () => { if (holdTimer.current) clearTimeout(holdTimer.current); holdTimer.current = null; setHolding(false); };
  const openActivity = (id: LearnActivityId) => {
    const entry = ACTIVITIES.find(item => item.id === id);
    if (!entry) return;
    setActivity(id);
    if (entry.type === "timer") { setRemaining(duration); setRunning(true); setScreen("timer"); }
    if (entry.type === "lesson") { setLessonStep(0); setScreen("lesson"); }
    if (entry.type === "explorer") { setSelectedTooth("54"); setScreen("explorer"); }
    if (entry.type === "food") { setFoodIndex(0); setAnswer(null); setScreen("food"); }
    if (entry.type === "quiz") { setQuizIndex(0); setAnswer(null); setScore(0); setScreen("quiz"); }
  };
  const finish = () => { setRunning(false); setCompleted(current => new Set([...current, activity])); setScreen("complete"); };
  const title = screen === "home" ? "DentaIA Learn" : screen === "timer" ? "Misión: muelas brillantes" : screen === "complete" ? "¡Misión cumplida!" : screen === "lesson" ? "¿Por qué se caen los dientes?" : screen === "food" ? "¿Qué comen tus dientes?" : screen === "quiz" ? "¿Cuánto sabes?" : "Conoce tus dientes";
  return <div className="kids-learn">
    <header className="learn-header"><div className="learn-wrap learn-header-inner"><div className="learn-adult-control"><button type="button" aria-label="Mantén presionado para volver con un adulto" onPointerDown={startHold} onPointerUp={stopHold} onPointerLeave={stopHold} onKeyDown={event => { if ((event.key === "Enter" || event.key === " ") && !event.repeat) startHold(); }} onKeyUp={stopHold} className={holding ? "is-holding" : ""}>Mantén presionado para volver con un adulto</button><Link href="/">Salir de la demostración</Link></div><strong>{title}</strong><div className="learn-profile" aria-label={`Perfil de demostración: ${LEARN_PROFILE.alias}`}><span>S</span>{LEARN_PROFILE.alias}</div></div></header>
    <main id="contenido" className="learn-wrap">
      <p className="learn-demo-note">Experiencia educativa de demostración · perfil ficticio · progreso solo en esta sesión</p>
      {screen === "home" && <div className="learn-home"><section className="learn-hero"><Denti/><h1>¡Hola! Soy Denti.</h1><p>Hoy tenemos una misión: cepillar las muelas de atrás con movimientos suaves.</p><button type="button" className="learn-primary" onClick={() => openActivity("muelas")}>¡Empezar misión!</button></section><div className="learn-home-side"><h2>Tus actividades</h2><div className="learn-activity-grid">{ACTIVITIES.map(item => <button type="button" className="learn-activity" key={item.id} onClick={() => openActivity(item.id)}><span className="learn-activity-icon" aria-hidden="true">{item.type === "timer" ? "◷" : item.type === "lesson" ? "?" : "✦"}</span><strong>{item.title}</strong><span>{item.description}</span><span className="learn-activity-status">{completed.has(item.id) ? "Practicada en esta sesión" : "Explorar"}</span></button>)}</div><section className="learn-badges"><h2>Tus insignias de práctica</h2><div>{[["Primera misión", completed.size > 0], ["Muelas brillantes", completed.has("muelas")], ["Explorador", completed.has("recambio")], ["Conoce tus dientes", completed.has("dientes")]].map(([label, active]) => <span className={active ? "is-earned" : ""} key={String(label)}><i aria-hidden="true">✧</i>{label}</span>)}</div><p>{completed.size} de {ACTIVITIES.length} actividades exploradas en esta sesión.</p></section></div></div>}
      {screen === "timer" && <div className="learn-timer-layout"><div className="learn-timer-ring" style={{ "--progress": `${(duration - remaining) / duration * 100}%` } as React.CSSProperties}><div><Denti size="small"/><strong role="timer" aria-label={`${remaining} segundos restantes`}>{formatTime(remaining)}</strong><span>quedan</span></div></div><div className="learn-timer-side"><section className="learn-instruction"><span>AHORA</span><h1>{activity === "muelas" ? "Muelas de abajo, lado izquierdo" : "Cepillado suave de todas las superficies"}</h1><p>Cepilla suave, en círculos pequeños, como si pintaras.</p></section><div className="learn-zones" aria-label="Zonas de cepillado">{["Arriba izq.", "Arriba der.", "Abajo izq.", "Abajo der."].map((zone, index) => <span className={Math.floor((duration - remaining) / 30) === index ? "is-current" : ""} key={zone}>{zone}</span>)}</div><div className="learn-timer-actions"><button type="button" onClick={() => { if (remaining === 0) { setRemaining(duration); setRunning(true); } else setRunning(!running); }}>{running ? "Pausar" : remaining === 0 ? "Reiniciar" : "Reanudar"}</button><button type="button" className="learn-primary" onClick={finish}>¡Terminé!</button></div><p className="learn-small">El temporizador orienta una práctica educativa. Las instrucciones también se muestran en texto; no hay sonido.</p></div></div>}
      {screen === "complete" && <div className="learn-complete"><section><Denti/><h1>¡Lo lograste!</h1><p>Practicaste el cepillado. Denti celebra tu esfuerzo, sin evaluar tu salud dental.</p><div className="learn-earned">Insignia de práctica: {activity === "muelas" ? "Muelas brillantes" : ACTIVITIES.find(item => item.id === activity)?.title}</div></section><aside><h2>Tu progreso en esta sesión</h2><p>{completed.size} de {ACTIVITIES.length} actividades exploradas.</p><button type="button" className="learn-primary" onClick={() => setScreen("home")}>Volver a mis actividades</button><p className="learn-small">Este progreso de demostración no se comparte ni se guarda.</p></aside></div>}
      {screen === "lesson" && <section className="learn-lesson"><div className="learn-lesson-visual"><Denti/><span>Paso {lessonStep + 1} de {LESSON.length}</span></div><div><p className="learn-overline">APRENDEMOS CON DENTI</p><h1>{LESSON[lessonStep].title}</h1><p>{LESSON[lessonStep].body}</p><progress value={lessonStep + 1} max={LESSON.length} aria-label="Progreso de la lección"/><div className="learn-lesson-actions"><button type="button" onClick={() => lessonStep === 0 ? setScreen("home") : setLessonStep(lessonStep - 1)}>Volver</button><button type="button" className="learn-primary" onClick={() => lessonStep === LESSON.length - 1 ? finish() : setLessonStep(lessonStep + 1)}>{lessonStep === LESSON.length - 1 ? "Terminar actividad" : "Siguiente paso"}</button></div></div></section>}
      {screen === "explorer" && <section className="learn-explorer"><div><p className="learn-overline">DENTICIÓN TEMPORAL · FDI</p><h1>Toca un diente para conocerlo</h1><p>Esta arcada es una ilustración educativa. No es la boca de ningún niño.</p><div className="learn-tooth-grid" role="group" aria-label="Piezas dentales">{[...DENTITIONS.Temporal.upper, ...DENTITIONS.Temporal.lower].map(fdi => <button key={fdi} type="button" aria-pressed={selectedTooth === fdi} onClick={() => setSelectedTooth(fdi)}>{fdi}</button>)}</div></div><aside><Denti size="small"/><h2>Pieza {selectedTooth}</h2><p>{toothName(selectedTooth)}.</p><p>La numeración FDI ayuda a identificar cada pieza.</p><button type="button" className="learn-primary" onClick={finish}>Terminar exploración</button></aside></section>}
      {screen === "food" && <section className="learn-interactive"><p className="learn-overline">ALIMENTOS · {foodIndex + 1} DE {FOOD_ITEMS.length}</p><h1>¿Qué elegirías con más frecuencia?</h1><div className="learn-interactive-item" aria-live="polite"><span aria-hidden="true">{FOOD_ITEMS[foodIndex].emoji}</span><h2>{FOOD_ITEMS[foodIndex].name}</h2></div><div className="learn-interactive-actions"><button type="button" disabled={answer !== null} onClick={() => setAnswer(1)}>Más a menudo</button><button type="button" disabled={answer !== null} onClick={() => setAnswer(0)}>Solo a veces</button></div>{answer !== null && <div role="status"><p>{answer === Number(FOOD_ITEMS[foodIndex].isGood) ? "¡Bien pensado!" : "Sigamos aprendiendo."} {FOOD_ITEMS[foodIndex].hint}</p><button type="button" className="learn-primary" onClick={() => { if (foodIndex === FOOD_ITEMS.length - 1) finish(); else { setFoodIndex(foodIndex + 1); setAnswer(null); } }}>{foodIndex === FOOD_ITEMS.length - 1 ? "Terminar actividad" : "Siguiente alimento"}</button></div>}</section>}
      {screen === "quiz" && <section className="learn-interactive"><p className="learn-overline">PREGUNTA {quizIndex + 1} DE {QUIZ_QUESTIONS.length}</p><h1>{QUIZ_QUESTIONS[quizIndex].question}</h1><div className="learn-interactive-options">{QUIZ_QUESTIONS[quizIndex].options.map((option, index) => <button key={option} type="button" disabled={answer !== null} onClick={() => { setAnswer(index); if (index === QUIZ_QUESTIONS[quizIndex].correctIndex) setScore(score + 1); }}>{option}</button>)}</div>{answer !== null && <div role="status"><p>{answer === QUIZ_QUESTIONS[quizIndex].correctIndex ? "¡Correcto!" : "Buena práctica."} {QUIZ_QUESTIONS[quizIndex].explanation}</p><button type="button" className="learn-primary" onClick={() => { if (quizIndex === QUIZ_QUESTIONS.length - 1) finish(); else { setQuizIndex(quizIndex + 1); setAnswer(null); } }}>{quizIndex === QUIZ_QUESTIONS.length - 1 ? "Ver mi progreso" : "Siguiente pregunta"}</button></div>}<p>Aciertos en esta práctica: {score}</p></section>}
    </main>
    <DentiKids />
  </div>;
}

function DentiKids() {
  const [open, setOpen] = useState(false);
  return open ? (
    <div className="denti-kids-widget" role="dialog" aria-label="Denti Kids">
      <div className="denti-kids-header">
        <span role="img" aria-hidden="true">🦷</span>
        <strong>Denti</strong>
        <button aria-label="Cerrar Denti" onClick={() => setOpen(false)}>✕</button>
      </div>
      <div className="denti-kids-body">
        <p>¡Hola! Soy Denti. ¿Quieres practicar algo hoy?</p>
        <p className="denti-kids-note">Soy una demostración. No puedo responder preguntas reales.</p>
      </div>
    </div>
  ) : (
    <button className="denti-kids-launcher" onClick={() => setOpen(true)} aria-label="Habla con Denti">
      <span role="img" aria-hidden="true">🦷</span>
    </button>
  );
}
