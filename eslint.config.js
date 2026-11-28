import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettierConfig from 'eslint-config-prettier';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      'dist',
      '.baseline',
      'node_modules',
      'vite.config.d.ts',
      'vite.config.js',
      'tsconfig.tsbuildinfo',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      react,
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    settings: { react: { version: '19.0' } },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      // Existing `useEffect(setState)` sync-with-prop patterns are intentional
      // and out-of-scope for this lint pass. New code should prefer the
      // "derive state during render" pattern documented in
      // https://react.dev/learn/you-might-not-need-an-effect — keep this as
      // a warning so it stays visible without blocking CI.
      'react-hooks/set-state-in-effect': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      // We use TypeScript for prop validation
      'react/prop-types': 'off',
      // React 17+ JSX transform — React doesn't need to be in scope
      'react/react-in-jsx-scope': 'off',
      // Allow `''` inside JSX text where useful
      'react/no-unescaped-entities': 'off',
    },
  },
  // src/games is a portable module: it talks to the host only through
  // games/core/platform (configured in src/app/gamesPlatform.ts).
  {
    files: ['src/games/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/*', '@shared/*', '@games/*', '@landing/*'],
              message:
                'src/games must stay portable: use relative imports and games/core/platform instead of host modules.',
            },
          ],
        },
      ],
    },
  },
  // Skin layer: art files export asset maps next to components by design.
  {
    files: ['src/games/core/skin/**/*.{ts,tsx}', 'src/games/core/skins/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // Config / build files use Node globals + CommonJS
  {
    files: ['**/*.config.{js,cjs}', 'postcss.config.js', 'tailwind.config.js'],
    languageOptions: {
      globals: { ...globals.node },
      sourceType: 'module',
    },
  },
  // Disables stylistic rules that would conflict with Prettier
  prettierConfig,
);
