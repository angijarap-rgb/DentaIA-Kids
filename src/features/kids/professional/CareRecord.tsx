"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Alert, Badge, Button, Card, Select, Textarea } from "@/design-system/components";
import { ARCADA_INFERIOR, ARCADA_SUPERIOR } from "@/features/odontograma/modelo";
import type { Database } from "@/lib/supabase/database.types";
import { CAPTURE_MIME_TYPES, captureViews } from "../family/capture";
import { CAPTURE_BUCKET, captureObjectPath } from "../family/capture-storage";
import styles from "../family/family.module.css";

type Client = SupabaseClient<Database>;
type Capture = Database["public"]["Tables"]["kids_captures"]["Row"];
type ToothEntry = Database["public"]["Tables"]["kids_tooth_history"]["Row"];
const statuses = { observation: "Observación", reviewed: "Revisada", clear: "Sin observación" } as const;
const primary = [[55,54,53,52,51,61,62,63,64,65], [85,84,83,82,81,71,72,73,74,75]];
const permanent = [ARCADA_SUPERIOR, ARCADA_INFERIOR];
const dateFormat = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });

function CaptureImages({ client, capture }: { client: Client; capture: Capture }) {
  const [images, setImages] = useState<string[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    async function load() {
      for (const { id } of captureViews) {
        const response = await client.storage.from(CAPTURE_BUCKET).download(captureObjectPath(capture.profile_id, capture.id, id));
        if (!active) return;
        if (response.error || !CAPTURE_MIME_TYPES.some(type => type === response.data?.type)) throw new Error("Image unavailable");
        urls.push(URL.createObjectURL(response.data));
      }
      setImages(urls);
    }
    void load().catch(() => { if (active) setError(true); });
    return () => { active = false; urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [capture.id, capture.profile_id, client]);

  if (error) return <Alert tone="error" title="Fotografías no disponibles">Verifica que tu acceso siga activo.</Alert>;
  if (!images) return <p role="status">Cargando fotografías…</p>;
  return <div className={styles.photos}>
    {images.map((src, index) => <Image key={src} src={src} width={320} height={132}
      className={styles.photo} alt={`Fotografía de prueba · ${captureViews[index].label}`} unoptimized />)}
  </div>;
}

export default function CareRecord({ client, profileId, professional = false, revision = 0 }: {
  client: Client; profileId: string; professional?: boolean; revision?: number;
}) {
  const [data, setData] = useState<{ captures: Capture[]; entries: ToothEntry[] }>();
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [captureId, setCaptureId] = useState("");
  const [dentition, setDentition] = useState("primary");
  const [tooth, setTooth] = useState(55);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const submitting = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const [captures, entries] = await Promise.all([
        client.from("kids_captures").select("*").eq("profile_id", profileId).not("submitted_at", "is", null)
          .order("submitted_at", { ascending: false }).limit(100).abortSignal(controller.signal),
        client.from("kids_tooth_history").select("*").eq("profile_id", profileId)
          .order("created_at", { ascending: false }).order("id", { ascending: false }).abortSignal(controller.signal),
      ]);
      if (controller.signal.aborted) return;
      if (captures.error || entries.error) throw new Error("Record unavailable");
      setData({ captures: captures.data, entries: entries.data });
    }
    void load().catch(() => {
      if (!controller.signal.aborted) {
        setData(undefined);
        setError("No pudimos cargar el historial del perfil.");
      }
    });
    return () => controller.abort();
  }, [client, profileId, revision, refresh]);

  async function write(event: FormEvent<HTMLFormElement>, operation: "tooth" | "review") {
    event.preventDefault();
    if (!professional || submitting.current) return;
    const form = event.currentTarget;
    const body = new FormData(form);
    const note = String(body.get("note") || "").trim();
    const status = Object.keys(statuses).find(key => key === body.get("status")) as ToothEntry["status"] | undefined;
    if (!note || note.length > 500 || (operation === "tooth" && !status)) {
      setNotice("");
      setError("Ingresa una nota de 1 a 500 caracteres y selecciona el estado cuando corresponda.");
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = operation === "review"
        ? await client.rpc("kids_review_capture", { capture: captureId, note })
        : await client.from("kids_tooth_history").insert({ profile_id: profileId, tooth, status: status!, note });
      if (response.error) throw response.error;
      setNotice(operation === "review" ? "Revisión guardada." : "Registro de pieza guardado.");
      form.reset();
      setRefresh(value => value + 1);
    } catch {
      setError("La operación no se completó. Verifica el permiso y actualiza el historial.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  const capture = data?.captures.find(item => item.id === captureId);
  const toothHistory = data?.entries.filter(item => item.tooth === tooth) ?? [];
  const latest = new Map<number, ToothEntry>();
  data?.entries.forEach(entry => { if (!latest.has(entry.tooth)) latest.set(entry.tooth, entry); });

  return <>
    {error && <Alert tone="error" title="Expediente Kids">{error}</Alert>}
    {notice && <p role="status">{notice}</p>}
    <Card id="historial" className={styles.stack}>
      <div className={styles.actions}>
        <h2>Historial de evaluaciones</h2>
        <Button variant="secondary" type="button" onClick={() => { setError(""); setRefresh(value => value + 1); }}>Actualizar historial</Button>
      </div>
      {!data && !error && <p role="status">Cargando historial…</p>}
      {data?.captures.length === 0 && <p>Aún no hay capturas guardadas para este perfil.</p>}
      {!!data?.captures.length && <ul className={styles.recordList}>{data.captures.map(item => (
        <li key={item.id} className={styles.actions}>
          <Button variant="secondary" aria-pressed={captureId === item.id} type="button" disabled={busy}
            onClick={() => setCaptureId(current => current === item.id ? "" : item.id)}>
            {dateFormat.format(new Date(item.submitted_at!))}
          </Button>
          <Badge tone={item.reviewed_at ? "success" : "warning"}>{item.reviewed_at ? "Revisada" : "Pendiente de revisión"}</Badge>
        </li>
      ))}</ul>}
      {capture && <section className={styles.stack} aria-label="Detalle de la captura">
        <CaptureImages key={capture.id} client={client} capture={capture} />
        {capture.review_note && <p>Revisión profesional de prueba: {capture.review_note}</p>}
        {professional && !capture.reviewed_at && <form className={styles.stack} onSubmit={event => void write(event, "review")}>
          <Textarea label="Nota de revisión de prueba" name="note" required maxLength={500} />
          <div><Button type="submit" loading={busy}>Completar revisión</Button></div>
        </form>}
      </section>}
    </Card>
    {data && <Card id="odontograma" className={styles.stack}>
      <h2>Odontograma 2D</h2>
      <Select label="Dentición" value={dentition} disabled={busy} onChange={event => {
        setDentition(event.target.value);
        setTooth(event.target.value === "primary" ? 55 : 18);
      }}>
        <option value="primary">Temporal</option><option value="permanent">Permanente</option>
      </Select>
      {(dentition === "primary" ? primary : permanent).map((arch, index) => <section key={index} className={styles.stack}>
        <h3>{index === 0 ? "Arcada superior" : "Arcada inferior"}</h3>
        <div className={styles.teeth}>{arch.map(piece => {
          const entry = latest.get(piece);
          return <Button key={piece} type="button" variant={tooth === piece ? "primary" : "secondary"} disabled={busy}
            aria-pressed={piece === tooth} aria-label={`Pieza ${piece}: ${entry ? statuses[entry.status] : "Sin registro"}`}
            onClick={() => setTooth(piece)}>{piece}{entry && <span aria-hidden="true"> ·</span>}</Button>;
        })}</div>
      </section>)}
      <h3>Historial de la pieza {tooth}</h3>
      {toothHistory.length ? <ul className={styles.recordList}>{toothHistory.map(entry => (
        <li key={entry.id}><strong>{statuses[entry.status]}</strong> · {dateFormat.format(new Date(entry.created_at))}<p>{entry.note}</p></li>
      ))}</ul> : <p>Sin registros profesionales para esta pieza.</p>}
      {professional && <form key={tooth} className={styles.stack} onSubmit={event => void write(event, "tooth")}>
        <Select label="Estado de la pieza" name="status" defaultValue="observation">
          {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Textarea label="Nota por pieza de prueba" name="note" required maxLength={500} />
        <div><Button type="submit" loading={busy}>Registrar en odontograma</Button></div>
      </form>}
    </Card>}
  </>;
}
