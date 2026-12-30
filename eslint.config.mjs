// ESLint: npm run lint (rules from tools/eslint-base.mjs, the same base as in the apps)
import basis from './tools/eslint-base.mjs';

export default [
  ...basis({ ignores: ['dist/**'] }),
];
