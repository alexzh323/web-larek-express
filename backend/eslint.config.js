const js = require('@eslint/js');
const parser = require('@typescript-eslint/parser');
const typescript = require('@typescript-eslint/eslint-plugin');

module.exports = [{
  ignores: ['**/@types/**'],
}, {
  files: ['src/**/*.ts'],
  languageOptions: { parser },
  plugins: { '@typescript-eslint': typescript },
  rules: {
    ...js.configs.recommended.rules,
    'no-undef': 'off', // TypeScript checks references.
    'no-unused-vars': 'off',
    'no-underscore-dangle': ['error', { allow: ['_id'] }],
    '@typescript-eslint/no-shadow': 'warn',
    '@typescript-eslint/no-unused-vars': ['error', {
      args: 'all',
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      caughtErrorsIgnorePattern: '^_',
    }],
  },
}];
