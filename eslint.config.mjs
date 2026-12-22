import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

const yasak = (property) => ({ property, message: 'Metin düğümü kullan; ham HTML yazılmaz.' });

export default [
  {
    ignores: ['dist/**', '.astro/**', 'node_modules/**', 'onizleme/**', 'kisisel/**', '.claude/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node, ...globals.serviceworker },
    },
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-properties': [
        'error',
        yasak('innerHTML'),
        yasak('outerHTML'),
        yasak('insertAdjacentHTML'),
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'Ham HTML yazılmaz.',
        },
      ],
    },
  },
  { files: ['**/*.astro'], rules: { 'astro/no-set-html-directive': 'error' } },
];
