import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import nextPlugin from "@next/eslint-plugin-next";

//───────────────────────────────────────────────────────────────
//ESLint Configuration
//
//This configuration is designed for a modern React + TypeScript
//project using Next.js. It combines recommended rule sets from:
//- ESLint core
//- typescript-eslint
//- eslint-plugin-react
//- eslint-plugin-react-hooks
//- @next/eslint-plugin-next
//
//Includes custom rules tailored for code quality, consistency,
//and compatibility with Prettier formatting.
//───────────────────────────────────────────────────────────────

export default [
  // ─────────────────────────────────────────────────────────────
  // Base rule sets: ESLint and TypeScript recommended rules
  // ─────────────────────────────────────────────────────────────
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  // ─────────────────────────────────────────────────────────────
  // Common JS/TSX rule overrides and plugin configurations
  // ─────────────────────────────────────────────────────────────
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "@next/next": nextPlugin,
    },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      // React rules
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // TypeScript rules
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "warn",

      // Prettier-related rules (if used with Prettier)
      "arrow-body-style": ["error", "as-needed"],
      "prefer-arrow-callback": "error",
    },
    // ── Plugin Settings ───
    settings: {
      react: {
        version: "detect",
      },
    },
  },
  {
    // Special rules for Next.js pages and components
    files: ["src/app/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "@next/next/no-html-link-for-pages": "error",
    },
  },
];
