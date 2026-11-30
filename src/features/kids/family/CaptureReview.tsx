"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { storeTestCapture } from "./capture-storage";
import Image from "next/image";
import { Alert, Button, Checkbox, Input } from "@/design-system/components";
import { CAPTURE_MIME_TYPES, captureViews, requestKidsAnalysis, simulateKidsInference, UnavailableError, validateCaptureFile, type CaptureView, type KidsAnalysisResult, type KidsAnalysisState, type KidsMockResponse } from "./capture";
import styles from "./family.module.css";

function CaptureSlot({ label, disabled, onReady }: { label: string; disabled: boolean; onReady: (file: File | null) => void }) {
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = useRef({ url: "", revision: 0 });

  useEffect(() => {
    const state = current.current;
    return () => {
      state.revision++;
      URL.revokeObjectURL(state.url);
    };
  }, []);

  function clear() {
    current.current.revision++;
    URL.revokeObjectURL(current.current.url);
    current.current.url = "";
    setPreview("");
    setBusy(false);
    setError("");
    onReady(null);
    return current.current.revision;
  }

  async function load(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const revision = clear();
    const failure = validateCaptureFile(file);
    if (failure) {
      setError(failure);
      return;
    }

    setBusy(true);
    const url = URL.createObjectURL(file);
    current.current.url = url;
    try {
      const previewImage = new window.Image();
      previewImage.src = url;
      await previewImage.decode();
      if (revision !== current.current.revision) return;
      setPreview(url);
      onReady(file);
    } catch {
      if (revision !== current.current.revision) return;
      URL.revokeObjectURL(url);
      current.current.url = "";
      setError("No pudimos abrir esta imagen. Elige otro archivo.");
    } finally {
      if (revision === current.current.revision) setBusy(false);
    }
  }

  return <div className={styles.stack}>
    <h3>{label}</h3>
    <Input type="file" disabled={disabled} label={`Abrir cámara · ${label}`} accept={CAPTURE_MIME_TYPES.join(",")} capture="environment" onChange={load} />
    <Input type="file" disabled={disabled} label={`Subir desde galería · ${label}`} accept={CAPTURE_MIME_TYPES.join(",")} onChange={load} error={error || undefined} />
    {busy && <p role="status">Abriendo imagen…</p>}
    {preview && <>
      <Image unoptimized src={preview} width={320} height={132} alt={`Vista previa de prueba · ${label}`} className={styles.photo} />
      <Button type="button" variant="secondary" disabled={disabled} onClick={clear}>Quitar foto · {label}</Button>
    </>}
  </div>;
}

function MlResultPanel({ state }: { state: KidsAnalysisState }) {
  if (state.phase === "idle" || state.phase === "unavailable") return null;
  if (state.phase === "running") return <Alert title="Análisis en curso">Enviando imágenes al servicio ML de Railway…</Alert>;
  if (state.phase === "error") return <Alert tone="error" title="Análisis no disponible">El servicio ML no respondió correctamente. La captura quedó guardada; un profesional puede revisarla.</Alert>;

  const { result } = state;
  return <section>
    <Alert title="Aviso importante antes de ver el análisis">
      <strong>Revisión profesional requerida.</strong> Este análisis es exploratorio y experimental. No tiene validación clínica ni pediátrica. Los modelos fueron entrenados con dentición adulta.
    </Alert>
    {result.analysis_limitations.map((limit, i) => (
      <p key={i} style={{ fontSize: "0.85rem", color: "var(--kids-text-secondary)", margin: "4px 0" }}>⚠ {limit}</p>
    ))}
    <MlFindingsSummary result={result} />
  </section>;
}

function MlFindingsSummary({ result }: { result: KidsAnalysisResult }) {
  if (result.analysis_status === "quality_rejected") {
    return <Alert tone="warning" title="Calidad insuficiente">Las imágenes no superaron el filtro de calidad. No se realizó análisis dental. Intenta con imágenes más nítidas.</Alert>;
  }
  if (result.analysis_status === "error") {
    return <Alert tone="error" title="Error en el análisis">El servicio reportó un error interno. La captura quedó guardada para revisión profesional.</Alert>;
  }
  const detectionCount = result.detections.length;
  const toothCount = result.dental_instances.length;
  return <Alert title="Regiones candidatas detectadas (exploratoria)">
    Se identificaron {toothCount} estructura(s) dentaria(s) y {detectionCount} región(es) candidata(s) para revisión. <strong>Estos hallazgos no son un diagnóstico.</strong> Un profesional autorizado debe revisar la captura antes de cualquier acción clínica.
  </Alert>;
}

export default function CaptureReview({ client, profileId, onSaved, age }: {
  client: SupabaseClient<Database>; profileId: string; onSaved: () => void; age?: number;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const [persist, setPersist] = useState(false);
  const [complete, setComplete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [files, setFiles] = useState<Partial<Record<CaptureView, File>>>({});
  const [result, setResult] = useState<KidsMockResponse | null>(null);
  const [mlState, setMlState] = useState<KidsAnalysisState>({ phase: "idle" });
  const draft = useRef<string | null>(null);
  const ready = captureViews.filter(view => files[view.id]).map(view => view.id);

  async function save() {
    if (!persist || ready.length !== captureViews.length || busy) return;
    const id = draft.current ??= window.crypto.randomUUID();
    setBusy(true);
    setSaveError(false);
    try {
      await storeTestCapture(client, profileId, id, files, persist);
      draft.current = null;

      // Request ML analysis after successful storage (server-side proxy to Railway)
      const frontImage = files["front"];
      if (frontImage) {
        setMlState({ phase: "running" });
        try {
          const mlResult = await requestKidsAnalysis(frontImage, { age, profileId, captureId: id });
          setMlState({ phase: "done", result: mlResult });
        } catch (err) {
          if (err instanceof UnavailableError) {
            setMlState({ phase: "unavailable", reason: err.message });
          } else {
            setMlState({ phase: "error", message: err instanceof Error ? err.message : "Error desconocido" });
          }
        }
      }

      setConfirmed(false);
      setPersist(false);
      setFiles({});
      setResult(null);
      setComplete(true);
      onSaved();
    } catch {
      setSaveError(true);
    } finally {
      setBusy(false);
    }
  }

  return <div className={styles.stack}>
    <p>Usa tres imágenes sintéticas. Puedes revisarlas localmente o guardarlas como una evaluación de prueba en el historial privado.</p>
    <details className={styles.captureGuide}>
      <summary>Ver ejemplo de encuadre frontal</summary>
      <figure>
        <Image src="/kids/modelo-dental.webp" width={800} height={324}
          alt="Ilustración frontal con los dientes centrados entre las encías" sizes="(max-width: 740px) 90vw, 460px" />
        <figcaption>Referencia ilustrativa para encuadrar la vista frontal.</figcaption>
      </figure>
    </details>
    <Checkbox label="Confirmo que usaré solo imágenes de prueba que no muestran pacientes." checked={confirmed} disabled={busy} onChange={event => {
      setConfirmed(event.target.checked);
      setComplete(false);
      setPersist(false);
      setFiles({});
      setResult(null);
      setMlState({ phase: "idle" });
    }} />
    {confirmed && <>
      <div className={styles.photos}>
        {captureViews.map(view => <CaptureSlot key={view.id} label={view.label} disabled={busy} onReady={file => {
          setFiles(previous => ({ ...previous, [view.id]: file ?? undefined }));
          setResult(null);
          setSaveError(false);
          setMlState({ phase: "idle" });
        }} />)}
      </div>
      <p role="status">{ready.length} de {captureViews.length} imágenes listas para revisar.</p>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" disabled={busy || ready.length !== captureViews.length} onClick={() => setResult(simulateKidsInference({ views: ready }))}>Revisión local (sin envío)</Button>
      </div>
      {result && <Alert title="Revisión local · sin inferencia">Se recibieron {result.receivedViews.length} vistas. No se generaron hallazgos clínicos. Guarda la captura para solicitar revisión profesional.</Alert>}
      <Checkbox label="Autorizo guardar estas imágenes sintéticas en el historial privado del perfil." checked={persist} disabled={busy} onChange={event => setPersist(event.target.checked)} />
      <Button type="button" loading={busy} disabled={!persist || ready.length !== captureViews.length} onClick={save}>Guardar captura de prueba</Button>
    </>}
    {complete && <Alert tone="success" title="Captura guardada">Puedes abrirla desde el historial del perfil.</Alert>}
    {saveError && <Alert tone="error" title="Captura pendiente">La captura no se publicó. Vuelve a intentar con las mismas imágenes.</Alert>}
    <MlResultPanel state={mlState} />
  </div>;
}
