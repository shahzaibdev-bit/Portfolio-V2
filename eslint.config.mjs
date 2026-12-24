import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // three.js objects are updated in place every frame.
  { files: ["components/keyboard/**", "components/play/PlayScene.tsx", "components/wall/Scene.tsx", "components/Stars.tsx"], rules: { "react-hooks/immutability": "off" } },
  // Override default ignores of eslint-config-next.
  { files: ["components/Lanyard.jsx"], rules: { "react-hooks/refs": "off", "react-hooks/immutability": "off", "react-hooks/exhaustive-deps": "off", "react-hooks/set-state-in-effect": "off" } },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
