/**
 * Tasks for the pre-commit hook (.husky/pre-commit), applied to the staged files only.
 * The hook runs lint-staged with --concurrent false, so the globs are processed in this order.
 */
export default {
  'src/**/*.{ts,html}': 'eslint --fix',
  '*': ['prettier --write --ignore-unknown', () => 'node scripts/run-related-tests.mjs'],
};
