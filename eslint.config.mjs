// @ts-check
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import astro from 'eslint-plugin-astro';
import vue from 'eslint-plugin-vue';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import vueParser from 'vue-eslint-parser';

export default defineConfig(
  globalIgnores(['dist/', '.astro/', 'node_modules/', 'public/']),

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs['flat/recommended'],
  ...vue.configs['flat/recommended'],

  {
    files: ['**/*.{ts,vue,astro}'],
    languageOptions: { globals: globals.browser },
    // The type checkers already report undefined identifiers.
    rules: { 'no-undef': 'off' },
  },
  {
    files: ['*.config.{mjs,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] },
    },
  },
  {
    // Architecture: src/lib is pure domain logic. It never touches the UI,
    // the framework or the browser, so it can be tested without a DOM.
    files: ['src/lib/**/*.ts'],
    ignores: ['src/lib/**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['vue', 'astro:*', '**/components/**', '**/composables/**'],
              message: 'src/lib must stay framework-free.',
            },
          ],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage'],
    },
  },
  {
    // Content is data: it may use types from src/lib, never components.
    files: ['src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['vue', '**/components/**', '**/composables/**'], message: 'src/data must not depend on the UI.' },
          ],
        },
      ],
    },
  },

  eslintConfigPrettier,
);
