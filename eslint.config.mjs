import tseslint from "typescript-eslint";

const kidsFiles = [
  "src/design-system/**/*.tsx",
  "src/app/(desarrollo)/desarrollo/design-system/**/*.tsx",
  "e2e/public/kids-design-system.spec.ts",
  "e2e/public/kids-preview.spec.ts",
  "e2e/public/kids-landing.spec.ts",
  "e2e/public/kids-family-preview.spec.ts",
  "e2e/public/smoke.spec.ts",
  "src/features/kids/**/*.{ts,tsx}",
  "src/app/familia/**/*.tsx",
  "src/app/profesional/kids/**/*.tsx",
  "src/app/api/kids/**/*.ts",
  "e2e/public/kids-family.spec.ts",
  "src/components/PublicShell.tsx",
  "src/app/(public)/page.tsx",
  "src/app/(kids-demo)/kids/demo/**/*.tsx",
  "src/app/(kids-demo)/kids/familia-preview/**/*.tsx",
  "src/app/(kids-demo)/kids/learn/**/*.tsx",
  "e2e/public/kids-learn.spec.ts",
  "src/app/(desarrollo)/desarrollo/kids-preview/**/*.tsx",
];

export default tseslint.config(
  { ignores: [".next/**", "node_modules/**", "public/mediapipe/**"] },
  ...tseslint.configs.recommended.map(config => ({ ...config, files: kidsFiles })),
  {
    files: kidsFiles,
    languageOptions: { globals: { process: "readonly", document: "readonly", window: "readonly" } },
  },
);
