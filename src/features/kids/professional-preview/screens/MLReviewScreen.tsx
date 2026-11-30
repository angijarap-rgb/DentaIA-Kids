"use client";
import { useState, type FormEvent } from "react";
import { Alert, Badge, Button, Card, Checkbox, Input, Select, Tabs, Textarea } from "@/design-system/components";
import { toothName } from "@/features/kids/dental-model";
import {
  demoMLResult,
  type ClinicalNoteEntry, type EvaluationItem, type MLAnalysisResult,
  type PatientRecord, type ProfView, type ProfessionalSnapshot,
} from "../model";

type Props = {
  evaluation: EvaluationItem;
  patient: PatientRecord;
  prof: ProfessionalSnapshot["professional"];
  mlResult?: MLAnalysisResult;
  onSubmit: (id: string, notes: Omit<ClinicalNoteEntry, "id" | "date" | "author">[]) => void;
  onRequestCorrection: (id: string, reason: string) => void;
  go: (v: ProfView) => void;
};

function fmt(value: string) {
  return new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

const SLOTS = [
  { label: "Arcada completa", key: "full_arch" },
  { label: "Vista anterior", key: "anterior" },
  { label: "Lateral derecha", key: "posterior_right" },
  { label: "Lateral izquierda", key: "posterior_left" },
];

const MODULES: Record<string, string> = {
  dentatoothseg: "Segmentación dental",
  dentaquality: "Calidad de imagen",
  dentadepth: "Profundidad",
  dentadetect: "Detección de hallazgos",
  dentafdi: "Notación FDI",
  dentalesionfdi: "LesionSeg (deshabilitado)",
};

export default function MLReviewScreen({ evaluation, patient, prof, mlResult = demoMLResult, onSubmit, onRequestCorrection, go }: Props) {
  const [activeSlot, setActiveSlot] = useState(0);
  const [layerPiezas, setLayerPiezas] = useState(true);
  const [layerHallazgos, setLayerHallazgos] = useState(true);
  const [notes, setNotes] = useState<{ tooth: string; finding: string; severity: ClinicalNoteEntry["severity"]; note: string }[]>([{ tooth: "", finding: "", severity: "observacion", note: "" }]);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [correctionMode, setCorrectionMode] = useState(false);
  const [correctionReason, setCorrectionReason] = useState("");
  const [decisions, setDecisions] = useState<Record<number, "confirmed" | "rejected">>({});
  const [fdis, setFdis] = useState<Record<number, string>>({});

  function addNote() { setNotes(o => [...o, { tooth: "", finding: "", severity: "observacion", note: "" }]); }
  function updateNote(i: number, field: string, val: string) { setNotes(o => o.map((n, j) => j === i ? { ...n, [field]: val } : n)); }
  function removeNote(i: number) { setNotes(o => o.filter((_, j) => j !== i)); }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!agreed) { setError("Confirma la revisión antes de guardar."); return; }
    if (notes.some(n => !n.tooth.trim() || !n.note.trim())) { setError("Completa pieza y observación en cada nota."); return; }
    onSubmit(evaluation.id, notes.map(n => ({
      evaluationId: evaluation.id, patientId: patient.id, patientAlias: patient.alias,
      tooth: n.tooth, finding: n.finding || "Observación", severity: n.severity, note: n.note,
    })));
  }

  function submitCorrection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!correctionReason.trim()) { setError("Indica el motivo de la corrección."); return; }
    onRequestCorrection(evaluation.id, correctionReason.trim());
  }

  const qTone = mlResult.quality.quality_status === "accepted" ? "success"
    : mlResult.quality.quality_status === "rejected" ? "error" : "warning";
  const qLabel = mlResult.quality.quality_status === "accepted" ? "Calidad aceptada"
    : mlResult.quality.quality_status === "rejected" ? "Calidad rechazada" : "Calidad incierta";

  return (
    <>
      <header className="prof-section-head">
        <div>
          <span className="prof-eyebrow">REVISIÓN CON ASISTENCIA ML</span>
          <h1>Evaluación de {patient.alias}</h1>
          <p>{fmt(evaluation.date)} · {evaluation.viewCount} vistas · Dentición {patient.dentition}</p>
        </div>
        <Button variant="secondary" onClick={() => go("expediente")}>← Expediente</Button>
      </header>

      <Alert tone="warning" title="DATOS SINTÉTICOS · Sin análisis ML real">
        Esta demostración usa un resultado sintético para visualizar la interfaz. No se ejecutó ningún modelo ML. La revisión profesional es obligatoria antes de cualquier uso clínico.
      </Alert>

      {mlResult.partial_result && Object.keys(mlResult.errors).length > 0 && (
        <div style={{ marginTop: 12 }}><Alert tone="error" title={`Resultado parcial · ${Object.keys(mlResult.errors).length} módulo(s) con error`}>
          {Object.entries(mlResult.errors).map(([mod, err]) => (
            <span key={mod} style={{ display: "block" }}><strong>{mod}:</strong> {err}</span>
          ))}
        </Alert></div>
      )}

      <div className="prof-revision-grid" style={{ marginTop: 20 }}>
        {/* Visor de fotografías */}
        <div className="prof-stack">
          <div className="prof-slot-tabs">
            {SLOTS.map((s, i) => (
              <button key={s.key} type="button" aria-pressed={activeSlot === i} onClick={() => setActiveSlot(i)}>{s.label}</button>
            ))}
          </div>

          <div className="prof-ml-layer-bar">
            <span className="prof-eyebrow" style={{ alignSelf: "center" }}>CAPAS</span>
            <button type="button" aria-pressed={layerPiezas} onClick={() => setLayerPiezas(o => !o)} className={layerPiezas ? "active" : ""}>
              Piezas FDI ({mlResult.dental_instances.length})
            </button>
            <button type="button" aria-pressed={layerHallazgos} onClick={() => setLayerHallazgos(o => !o)} className={layerHallazgos ? "active" : ""}>
              Hallazgos ({mlResult.detections.length})
            </button>
            <Badge tone={qTone}>{qLabel}</Badge>
          </div>

          <div className="prof-ml-viewer" role="img" aria-label={`Vista sintética ${SLOTS[activeSlot].label} de ${patient.alias}`}>
            <div className="prof-ml-viewer-inner">
              <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true" style={{ opacity: .35, position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
                <rect x="4" y="13" width="44" height="32" rx="5" stroke="white" strokeWidth="2.5" />
                <circle cx="26" cy="29" r="9" stroke="white" strokeWidth="2.5" />
                <path d="M19 13l3.5-6h7l3.5 6" stroke="white" strokeWidth="2.5" strokeLinejoin="round" />
              </svg>
              <span style={{ position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)", color: "rgba(255,255,255,.6)", fontSize: ".8rem", whiteSpace: "nowrap" }}>Vista sintética · {SLOTS[activeSlot].label}</span>
              {layerPiezas && (
                <svg className="prof-ml-overlay" viewBox="0 0 600 400" aria-hidden="true">
                  {mlResult.dental_instances.map(t => {
                    const [x1, y1, x2, y2] = t.bbox;
                    const fdi = fdis[t.instance_id] ?? t.fdi;
                    return (
                      <g key={t.instance_id}>
                        <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} fill="none" stroke="#4dd8e6" strokeWidth="1.5" rx="3" strokeDasharray="4 2" />
                        <text x={x1 + 2} y={y1 - 3} fill="#4dd8e6" fontSize="10" fontWeight="bold">{fdi}</text>
                      </g>
                    );
                  })}
                  {layerHallazgos && mlResult.detections.map(d => (
                    <g key={d.detection_id}>
                      <rect x={d.bbox[0]} y={d.bbox[1]} width={d.bbox[2] - d.bbox[0]} height={d.bbox[3] - d.bbox[1]} fill="rgba(255,160,0,.18)" stroke="#ffa000" strokeWidth="1.5" rx="3" />
                      <text x={d.bbox[0] + 2} y={d.bbox[1] - 3} fill="#ffa000" fontSize="9">{d.label_es.substring(0, 20)}</text>
                    </g>
                  ))}
                </svg>
              )}
            </div>
          </div>

          <Card>
            <span className="prof-eyebrow">CALIDAD DE IMAGEN</span>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
              <Badge tone={qTone}>{qLabel}</Badge>
              {mlResult.quality.quality_disagreement && <Badge tone="warning">Desacuerdo entre modelos</Badge>}
              <span style={{ fontSize: ".8rem", color: "var(--kids-text-secondary)" }}>Aceptación: {(mlResult.quality.acceptance_probability * 100).toFixed(1)}%</span>
            </div>
            {mlResult.quality.rejection_reasons.length > 0 && (
              <p style={{ margin: "6px 0 0", fontSize: ".82rem" }}>Motivos: {mlResult.quality.rejection_reasons.join(", ")}</p>
            )}
          </Card>
        </div>

        {/* Formulario de revisión */}
        <div className="prof-stack">
          <Tabs items={[
            {
              label: "Hallazgos ML",
              content: (
                <div className="prof-stack" style={{ marginTop: 12 }}>
                  <Alert tone="warning" title="Revisión obligatoria">
                    Estos son candidatos de revisión generados por el modelo, no diagnósticos. Toda decisión clínica es responsabilidad del profesional.
                  </Alert>
                  {mlResult.detections.length === 0
                    ? <p style={{ fontSize: ".88rem" }}>No se detectaron hallazgos en esta muestra sintética.</p>
                    : mlResult.detections.map(d => {
                      const associated = mlResult.dental_instances.find(t => t.instance_id === d.associated_tooth_instance_id);
                      return (
                        <Card key={d.detection_id} className="prof-ml-finding-row">
                          <div style={{ flex: 1 }}>
                            <strong style={{ fontSize: ".9rem" }}>{d.label_es}</strong>
                            <div className="prof-ml-score-bar"><div className="prof-ml-score-bar-fill" style={{ width: `${(d.score * 100).toFixed(0)}%` }} /></div>
                            <small>{(d.score * 100).toFixed(0)}% confianza del modelo · Región candidata a revisión</small>
                            {associated && <small style={{ display: "block" }}>Pieza asociada: {fdis[associated.instance_id] ?? associated.fdi}</small>}
                          </div>
                          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                            <Button variant={decisions[d.detection_id] === "confirmed" ? "primary" : "secondary"} onClick={() => setDecisions(o => ({ ...o, [d.detection_id]: "confirmed" }))}>✓</Button>
                            <Button variant={decisions[d.detection_id] === "rejected" ? "primary" : "ghost"} onClick={() => setDecisions(o => ({ ...o, [d.detection_id]: "rejected" }))}>✗</Button>
                          </div>
                        </Card>
                      );
                    })
                  }
                  <Alert title="Limitaciones del análisis ML">
                    <ul style={{ paddingLeft: 18, margin: 0 }}>
                      {mlResult.analysis_limitations.map((l, i) => <li key={i} style={{ margin: "2px 0", fontSize: ".8rem" }}>{l}</li>)}
                    </ul>
                  </Alert>
                </div>
              ),
            },
            {
              label: "Piezas FDI",
              content: (
                <div className="prof-stack" style={{ marginTop: 12 }}>
                  <p style={{ fontSize: ".84rem" }}>
                    FDI: {mlResult.fdi_summary.assigned}/{mlResult.fdi_summary.total_teeth} piezas asignadas · {mlResult.fdi_summary.ambiguous} ambiguas · Dentición: {mlResult.fdi_summary.dentition}
                  </p>
                  {mlResult.dental_instances.length === 0
                    ? <p style={{ fontSize: ".88rem" }}>No se detectaron piezas en esta muestra.</p>
                    : mlResult.dental_instances.map(t => {
                      const activeFdi = fdis[t.instance_id] ?? t.fdi;
                      return (
                        <Card key={t.instance_id} style={{ padding: "10px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <Badge>{activeFdi}</Badge>
                            <span style={{ fontSize: ".82rem", flex: 1 }}>{toothName(activeFdi)} · {(t.score * 100).toFixed(0)}%</span>
                            <span style={{ fontSize: ".73rem", color: "var(--kids-text-secondary)" }}>{t.arch === "upper" ? "Sup." : "Inf."}</span>
                          </div>
                          {t.fdi_candidates.length > 1 && (
                            <div style={{ marginTop: 7 }}>
                              <small style={{ color: "var(--kids-text-secondary)" }}>Candidatos · selecciona el correcto:</small>
                              <div style={{ display: "flex", gap: 4, marginTop: 4, flexWrap: "wrap" }}>
                                {t.fdi_candidates.map(c => (
                                  <button key={c} type="button" onClick={() => setFdis(o => ({ ...o, [t.instance_id]: c }))}
                                    style={{ padding: "3px 10px", border: "1px solid", borderRadius: 99, fontSize: ".76rem", cursor: "pointer", borderColor: activeFdi === c ? "#1a5f7a" : "var(--kids-border-default)", background: activeFdi === c ? "#deedf5" : "#fff", fontWeight: activeFdi === c ? 800 : 400 }}>
                                    {c}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </Card>
                      );
                    })
                  }
                </div>
              ),
            },
            {
              label: "Notas clínicas",
              content: (
                <form onSubmit={submit} className="prof-stack" style={{ marginTop: 12 }}>
                  <p style={{ fontSize: ".88rem" }}>Registra tus observaciones por pieza. No introduzcas diagnósticos generados automáticamente.</p>
                  {notes.map((n, i) => (
                    <Card key={i} className="prof-note-entry">
                      <div className="prof-note-row">
                        <Input label="Pieza (FDI)" value={n.tooth} onChange={e => updateNote(i, "tooth", e.target.value)} required maxLength={3} placeholder="54" />
                        <Select label="Severidad" value={n.severity} onChange={e => updateNote(i, "severity", e.target.value as ClinicalNoteEntry["severity"])}>
                          <option value="observacion">Observación</option>
                          <option value="leve">Hallazgo leve</option>
                          <option value="moderado">Hallazgo moderado</option>
                          <option value="severo">Hallazgo severo</option>
                        </Select>
                      </div>
                      <Input label="Hallazgo (opcional)" value={n.finding} onChange={e => updateNote(i, "finding", e.target.value)} maxLength={80} placeholder="Seguimiento preventivo" />
                      <Textarea label="Observación" value={n.note} onChange={e => updateNote(i, "note", e.target.value)} required maxLength={500} hint="Describe solo lo observado, sin diagnóstico generado automáticamente." />
                      {notes.length > 1 && <Button type="button" variant="ghost" onClick={() => removeNote(i)}>Eliminar esta nota</Button>}
                    </Card>
                  ))}
                  <Button type="button" variant="secondary" onClick={addNote}>+ Agregar pieza</Button>
                  <Checkbox
                    label={`Confirmo que soy ${prof.name} y que esta revisión refleja mi evaluación profesional de las vistas de demostración.`}
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                  />
                  {error && <Alert tone="error" title="Revisa la revisión">{error}</Alert>}
                  <div className="prof-actions">
                    <Button type="submit" disabled={!agreed}>Guardar revisión →</Button>
                    <Button type="button" variant="secondary" onClick={() => go("evaluaciones")}>Cancelar</Button>
                    <Button type="button" variant="ghost" onClick={() => { setCorrectionMode(o => !o); setError(""); }}>
                      {correctionMode ? "Cancelar corrección" : "Solicitar corrección de fotos"}
                    </Button>
                  </div>
                </form>
              ),
            },
            {
              label: "Resumen",
              content: (
                <div className="prof-stack" style={{ marginTop: 12 }}>
                  <Card>
                    <span className="prof-eyebrow">MÓDULOS ML</span>
                    {Object.entries(MODULES).map(([mod, label]) => (
                      <div key={mod} className="prof-ml-module-status">
                        <span style={{ fontSize: ".85rem" }}>{label}</span>
                        {mlResult.errors[mod]
                          ? <Badge tone="error">Error</Badge>
                          : mod === "dentalesionfdi" ? <Badge>Deshabilitado</Badge>
                            : <Badge tone="success">OK</Badge>}
                      </div>
                    ))}
                  </Card>
                  <Alert title="Limitaciones del análisis ML">
                    <ul style={{ paddingLeft: 18, margin: 0 }}>
                      {mlResult.analysis_limitations.map((l, i) => <li key={i} style={{ margin: "2px 0", fontSize: ".8rem" }}>{l}</li>)}
                    </ul>
                  </Alert>
                </div>
              ),
            },
          ]} />

          {correctionMode && (
            <form onSubmit={submitCorrection} className="prof-correction-panel prof-stack">
              <h2>Solicitar nuevas fotografías</h2>
              <Textarea
                label="Motivo de la corrección"
                value={correctionReason}
                onChange={e => setCorrectionReason(e.target.value)}
                required maxLength={300}
                hint="Ejemplo: las vistas laterales no muestran los dientes con claridad."
              />
              {error && <Alert tone="error" title="Revisa el motivo">{error}</Alert>}
              <Alert tone="warning" title="Acción visible para el tutor">En el servicio real, el tutor verá este mensaje en su portal familiar.</Alert>
              <div className="prof-actions">
                <Button type="submit">Enviar solicitud →</Button>
                <Button type="button" variant="secondary" onClick={() => { setCorrectionMode(false); setError(""); }}>Cancelar</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
