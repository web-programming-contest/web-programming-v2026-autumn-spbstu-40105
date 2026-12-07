/**
 * ESLint (flat config) для фронтенда: ES-модули, браузерное окружение.
 * Запуск: npm run lint
 */
const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser }
    },
    rules: {
      'no-console': 'warn'
    }
  },
  {
    // конфиги сборки — CommonJS в Node-окружении
    files: ['eslint.config.js', 'webpack.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { ...globals.node }
    }
  },
  {
    ignores: ['dist/**', 'node_modules/**']
  }
];
