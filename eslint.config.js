import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Feature-Sliced Design: a layer may import only from layers below it.
const layers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared'];

export default tseslint.config(
  { ignores: ['dist', 'public/mockServiceWorker.js'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      boundaries,
    },
    settings: {
      'boundaries/include': ['src/**/*'],
      'boundaries/elements': [
        ...layers.map((layer) => ({
          type: layer,
          pattern: layer === 'app' || layer === 'shared' ? `src/${layer}` : `src/${layer}/*`,
          mode: 'folder',
          capture: ['slice'],
        })),
        { type: 'mocks', pattern: 'src/mocks', mode: 'folder' },
        { type: 'test', pattern: 'src/test', mode: 'folder' },
      ],
      'import/resolver': { typescript: { project: './tsconfig.app.json' } },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          rules: [
            { from: 'app', allow: ['pages', 'widgets', 'features', 'entities', 'shared', 'mocks'] },
            { from: 'pages', allow: ['widgets', 'features', 'entities', 'shared'] },
            { from: 'widgets', allow: ['features', 'entities', 'shared'] },
            { from: 'features', allow: ['entities', 'shared'] },
            { from: 'entities', allow: ['shared', ['entities', { slice: '${from.slice}' }]] },
            { from: 'shared', allow: ['shared'] },
            { from: 'mocks', allow: ['shared'] },
            { from: 'test', allow: ['app', 'pages', 'widgets', 'features', 'entities', 'shared', 'mocks'] },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/pages/*/*', '@/widgets/*/*', '@/features/*/*', '@/entities/*/*'],
              message: 'Import a slice through its public index.ts only.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/mocks/**'],
    rules: {
      'no-restricted-imports': 'off',
      'react-refresh/only-export-components': 'off',
      'boundaries/element-types': 'off',
    },
  },
  {
    files: ['src/app/router/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
);
