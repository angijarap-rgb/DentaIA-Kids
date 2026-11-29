import tseslint from "typescript-eslint";

const kidsFiles = [
  "src/design-system/**/*.tsx",
  "src/app/(desarrollo)/desarrollo/design-system/**/*.tsx",
  "e2e/public/kids-design-system.spec.ts",
  "e2e/public/kids-preview.spec.ts",
  "src/app/familia/**/*.tsx",
  "src/app/profesional/kids/**/*.tsx",
  "e2e/public/kids-family.spec.ts",
  "src/features/kids/**/*.{ts,tsx}",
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
