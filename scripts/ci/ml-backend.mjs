// Read-only observer for DentaIA-Kids-ML CI status, contract, and traceability.
// Requires ML_CI_TOKEN: fine-grained PAT with Actions:Read and Contents:Read
// on ann0912/DentaIA-Kids-ML, stored as a secret in this repository.
// Never dispatches workflows, publishes artifacts, or transmits secrets.
import { appendFileSync } from 'node:fs';

const ML_REPO = process.env.ML_REPO ?? 'ann0912/DentaIA-Kids-ML';
const ML_BRANCH = process.env.ML_BRANCH ?? 'main';
const token = process.env.ML_CI_TOKEN;
const mode = process.argv[2] ?? 'status'; // status | contract | traceability

function note(text) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
  console.log(text);
}

if (!token) {
  note(`## ML Backend · ${mode}\n` +
    `> ⚠️ Secreto \`ML_CI_TOKEN\` no configurado en este repositorio.\n>\n` +
    `> Crea un PAT de GitHub con permisos **Actions: Read** y **Contents: Read**\n` +
    `> limitado a \`${ML_REPO}\` y guárdalo como secreto \`ML_CI_TOKEN\`\n` +
    `> en la configuración de \`angijarap-rgb/DentaIA-Kids\`.\n\n` +
    `Quality Gate: **bloqueado por configuración pendiente**.\n`);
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

// ── status ──────────────────────────────────────────────────────────────────
if (mode === 'status') {
  const data = await get(
    `actions/workflows/ci.yml/runs?branch=${ML_BRANCH}&status=completed&per_page=1`
  );
  const run = data.workflow_runs?.[0];
  if (!run) {
    note(`## ML Backend · Estado CI\n❌ Sin ejecuciones completadas en \`${ML_BRANCH}\`.\n\nQuality Gate: **fallido**.\n`);
    process.exit(1);
  }
  const ok = run.conclusion === 'success';
  note(
    `## ML Backend · Estado CI\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| Repositorio | \`${ML_REPO}\` |\n` +
    `| Rama | \`${ML_BRANCH}\` |\n` +
    `| SHA | \`${run.head_sha.slice(0, 8)}\` |\n` +
    `| Resultado | **${run.conclusion}** |\n` +
    `| Actualizado | ${run.updated_at} |\n` +
    `| Enlace | [Ejecución](${run.html_url}) |\n\n` +
    `Quality Gate: **${ok ? 'aprobado' : 'fallido'}**.\n`
  );
  if (!ok) process.exit(1);
}

// ── contract ─────────────────────────────────────────────────────────────────
if (mode === 'contract') {
  const fileData = await get('contents/docs/openapi.json');
  const content = Buffer.from(fileData.content, 'base64').toString('utf-8');
  const spec = JSON.parse(content);
  const paths = spec.paths ?? {};

  // Required paths defined in FRONTEND_HANDOFF.md
  const required = ['/v1/analyze', '/health/live'];
  const missing = required.filter(p => !paths[p]);

  // Verify /v1/analyze accepts multipart/form-data
  const analyzeOp = paths['/v1/analyze']?.post;
  const hasMultipart = analyzeOp?.requestBody?.content?.['multipart/form-data'] != null;

  const ok = missing.length === 0 && hasMultipart;
  note(
    `## ML Backend · Contrato OpenAPI\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| Archivo | \`docs/openapi.json\` |\n` +
    `| SHA blob | \`${fileData.sha.slice(0, 8)}\` |\n` +
    `| Rutas requeridas | ${required.join(', ')} |\n` +
    `| Rutas ausentes | ${missing.length ? missing.join(', ') : '—'} |\n` +
    `| multipart/form-data en /v1/analyze | ${hasMultipart ? '✅' : '❌'} |\n\n` +
    `Quality Gate: **${ok ? 'aprobado' : 'fallido'}**.\n`
  );
  if (!ok) process.exit(1);
}

// ── traceability ──────────────────────────────────────────────────────────────
if (mode === 'traceability') {
  const branchData = await get(`branches/${ML_BRANCH}`);
  const sha = branchData.commit.sha;
  const date = branchData.commit.commit.author.date;
  const author = branchData.commit.commit.author.name;

  note(
    `## ML Backend · Trazabilidad\n` +
    `| Campo | Valor |\n| --- | --- |\n` +
    `| Repositorio | \`${ML_REPO}\` |\n` +
    `| Rama | \`${ML_BRANCH}\` |\n` +
    `| SHA HEAD | \`${sha}\` |\n` +
    `| Fecha | ${date} |\n` +
    `| Autor | ${author} |\n\n` +
    `### Pruebas que requieren pesos privados\n\n` +
    `Las siguientes pruebas están marcadas con \`@unittest.skipUnless\` y se omiten en CI público.\n` +
    `Deben ejecutarse en un entorno autorizado con acceso a los checkpoints en \`D:/DentaIA-runs/\`:\n\n` +
    `| Prueba | Checkpoint requerido |\n| --- | --- |\n` +
    `| \`test_real_inference_toothseg\` | \`iop-v2-imagenet/step-006200.pt\` |\n` +
    `| \`test_real_inference_lesionseg\` | \`lesion-v1-imagenet/epoch-0050.pt\` |\n` +
    `| \`test_real_inference_quality\` | \`quality-v1-imagenet/epoch-0025.pt\` |\n` +
    `| \`test_build_model_loads\` (DentaDetect) | \`runs/dentadetect/pretrained/checkpoint_best_ema.pth\` |\n` +
    `| \`test_predict_contract\` (DentaDetect) | \`runs/dentadetect/pretrained/checkpoint_best_ema.pth\` |\n` +
    `| \`test_inference_contract\` (DentaDepth) | \`weights/depth_anything_v2_small/\` |\n`
  );
}
