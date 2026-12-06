// Shared ESLint config for plain TypeScript packages (packages/*).
// Apps (apps/web, apps/mobile) bring their own config from their framework
// templates, so they are ignored here.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/.next/**",
      "**/.turbo/**",
      "**/coverage/**",
      "apps/**",
      "supabase/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
];
