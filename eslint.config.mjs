import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored anatomy kit and its generated runtime copy
    "anatomy/**",
    "src/components/chembond/anatomy/turn.js",
    "src/components/chembond/anatomy/canvas-painter.js",
  ]),
]);

export default eslintConfig;
