// Read-only observer for DentaIA-Kids-ML CI status, contract, and traceability.
// Requires ML_CI_TOKEN: fine-grained PAT with Actions:Read and Contents:Read
// on ann0912/DentaIA-Kids-ML, stored as a secret in this repository.
// Never dispatches workflows, publishes artifacts, or transmits secret values.
import { appendFileSync } from 'node:fs';

const ML_REPO = process.env.ML_REPO ?? 'ann0912/DentaIA-Kids-ML';
const ML_BRANCH = process.env.ML_BRANCH ?? 'main';
const token = process.env.ML_CI_TOKEN;
const mode = process.argv[2] ?? 'status'; // status | contract | traceability

function note(text) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  console.log(text);
}

// Write a key=value pair to GITHUB_OUTPUT so downstream jobs can read it.
function output(key, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
}

if (!token) {
  note(
    `## ML Backend · ${mode}\n` +
    `> ⚠️ Secreto \`ML_CI_TOKEN\` no configurado en este repositorio.\n>\n` +
    `> Crea un PAT de GitHub con permisos **Actions: Read** y **Contents: Read**\n` +
    `> limitado a \`${ML_REPO}\` y guárdalo como secreto \`ML_CI_TOKEN\`\n` +
    `> en la configuración de \`angijarap-rgb/DentaIA-Kids\`.\n\n` +
    `Quality Gate: **bloqueado por configuración pendiente**.\n`
  );
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

async function get(path) {
  const r = await fetch(`https://api.github.com/repos/${ML_REPO}/${path}`, {
    headers,
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`GitHub API ${r.status} en ${ML_REPO}/${path}`);
  return r.json();
}

// Pre-flight: verify token has access to the ML repo without printing the token value.
async function verifyTokenAccess() {
  const r = await fetch(`https://api.github.com/repos/${ML_REPO}`, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 401) throw new Error('ML_CI_TOKEN rechazado (401) — verifica que el PAT sea válido y no haya expirado.');
  if (r.status === 403) throw new Error('ML_CI_TOKEN sin permiso (403) — verifica que tenga Actions:Read y Contents:Read para ' + ML_REPO);
  if (r.status === 404) throw new Error('Repositorio no encontrado (404) — verifica ML_REPO y que el PAT tenga acceso a repos privados.');
  if (!r.ok) throw new Error(`Error inesperado verificando acceso: HTTP ${r.status}`);
  // Do not log any part of the response that could reveal the token or repo secrets.
}

// ── status ───────────────────────────────────────────────────────────────────
// Gets the last successful CI run on ML_BRANCH and exports its SHA as a job
// output (ml_sha). Downstream jobs (contract, traceability) MUST use this SHA
// to avoid querying a different HEAD and creating race conditions.
if (mode === 'status') {
  await verifyTokenAccess();

  const data = await get(
    `actions/workflows/ci.yml/runs?branch=${ML_BRANCH}&status=completed&per_page=1`
  );
  const run = data.workflow_runs?.[0];

  if (!run) {
    note(`## ML Backend · Estado CI\n❌ Sin ejecuciones completadas en \`${ML_BRANCH}\`.\n\nQuality Gate: **fallido**.\n`);
    process.exit(1);
  }

  const sha = run.head_sha;
  // Export SHA so ml-contrato and ml-trazabilidad anchor to the same commit.
  output('ml_sha', sha);
  output('ml_run_id', String(run.id));

  const ok = run.conclusion === 'success';
  note(
    `## ML Backend · Estado CI\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| Repositorio | \`${ML_REPO}\` |\n` +
    `| Rama | \`${ML_BRANCH}\` |\n` +
    `| SHA verificado | \`${sha}\` |\n` +
    `| Resultado | **${run.conclusion}** |\n` +
    `| Actualizado | ${run.updated_at} |\n` +
    `| Enlace | [Ejecución](${run.html_url}) |\n\n` +
    `Quality Gate: **${ok ? 'aprobado' : 'fallido'}**.\n`
  );
  if (!ok) process.exit(1);
}

// ── contract ─────────────────────────────────────────────────────────────────
// Fetches docs/openapi.json at the EXACT SHA verified by ml-ci-estado.
// Requires ML_SHA env var — set from needs.ml-ci-estado.outputs.ml_sha.
if (mode === 'contract') {
  const ref = process.env.ML_SHA;
  if (!ref || !/^[0-9a-f]{40}$/.test(ref)) {
    note(`## ML Backend · Contrato\n❌ ML_SHA inválido o ausente (\`${ref ?? 'undefined'}\`) — verifica que ml-ci-estado haya exportado el output ml_sha.\n\nQuality Gate: **fallido**.\n`);
    process.exit(1);
  }

  // Fetch openapi.json pinned to the CI-verified SHA (no race condition).
  const fileData = await get(`contents/docs/openapi.json?ref=${ref}`);
  const content = Buffer.from(fileData.content, 'base64').toString('utf-8');
  const spec = JSON.parse(content);
  const paths = spec.paths ?? {};

  const required = ['/v1/analyze', '/health/live'];
  const missing = required.filter(p => !paths[p]);
  const analyzeOp = paths['/v1/analyze']?.post;
  const hasMultipart = analyzeOp?.requestBody?.content?.['multipart/form-data'] != null;

  const ok = missing.length === 0 && hasMultipart;
  note(
    `## ML Backend · Contrato OpenAPI\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| SHA en integración | \`${ref.slice(0, 8)}\` |\n` +
    `| Archivo | \`docs/openapi.json\` |\n` +
    `| Rutas requeridas | ${required.join(', ')} |\n` +
    `| Rutas ausentes | ${missing.length ? missing.join(', ') : '—'} |\n` +
    `| multipart/form-data en /v1/analyze | ${hasMultipart ? '✅' : '❌'} |\n\n` +
    `Quality Gate: **${ok ? 'aprobado' : 'fallido'}**.\n`
  );
  if (!ok) process.exit(1);
}

// ── traceability ──────────────────────────────────────────────────────────────
// Records the CI-verified SHA and detects drift (commits that arrived on ML_BRANCH
// after the verified run). Drift is informational — integration proceeds against
// the verified SHA, not the drifted HEAD.
// Requires ML_SHA env var — set from needs.ml-ci-estado.outputs.ml_sha.
if (mode === 'traceability') {
  const pinnedSha = process.env.ML_SHA;
  if (!pinnedSha || !/^[0-9a-f]{40}$/.test(pinnedSha)) {
    note(`## ML Backend · Trazabilidad\n❌ ML_SHA inválido o ausente — verifica que ml-ci-estado haya exportado el output ml_sha.\n\nQuality Gate: **fallido**.\n`);
    process.exit(1);
  }

  const branchData = await get(`branches/${ML_BRANCH}`);
  const headSha = branchData.commit.sha;
  const headDate = branchData.commit.commit.author.date;
  const drifted = headSha !== pinnedSha;

  note(
    `## ML Backend · Trazabilidad\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| SHA en integración (CI verificado) | \`${pinnedSha}\` |\n` +
    `| HEAD actual de \`${ML_BRANCH}\` | \`${headSha}\` |\n` +
    `| Fecha HEAD | ${headDate} |\n` +
    `| Derivación detectada | ${drifted ? '⚠️ Sí — hay commits nuevos tras el CI verificado (integración usa el SHA verificado, no el HEAD)' : '✅ No'} |\n\n` +
    `### Pruebas que requieren pesos privados (entorno autorizado)\n\n` +
    `Las siguientes pruebas están marcadas con \`@unittest.skipUnless\` y se omiten en CI público.\n` +
    `Deben ejecutarse con acceso a los checkpoints en \`D:/DentaIA-runs/\`:\n\n` +
    `| Prueba | Checkpoint requerido |\n| --- | --- |\n` +
    `| \`test_real_inference_toothseg\` | \`iop-v2-imagenet/step-006200.pt\` |\n` +
    `| \`test_real_inference_lesionseg\` | \`lesion-v1-imagenet/epoch-0050.pt\` |\n` +
    `| \`test_real_inference_quality\` | \`quality-v1-imagenet/epoch-0025.pt\` |\n` +
    `| \`test_build_model_loads\` (DentaDetect) | \`runs/dentadetect/pretrained/checkpoint_best_ema.pth\` |\n` +
    `| \`test_predict_contract\` (DentaDetect) | \`runs/dentadetect/pretrained/checkpoint_best_ema.pth\` |\n` +
    `| \`test_inference_contract\` (DentaDepth) | \`weights/depth_anything_v2_small/\` |\n`
  );
  // Drift does not fail this job — it is recorded for audit only.
}
