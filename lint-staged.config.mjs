/**
 * Runs from the repo root, because that is where git executes the husky hook.
 * Globs are therefore repo-relative.
 *
 * Only frontend/ is covered: the backend has no prettier config or dependency
 * of its own, so there is nothing to format there.
 *
 * prettier lives in frontend/node_modules, hence `pnpm -C frontend exec`.
 * lint-staged passes ABSOLUTE paths, so changing the working directory does not
 * affect which files are formatted, and prettier still finds
 * frontend/prettier.config.mjs by walking up from each file.
 *
 * No shell is involved (lint-staged dropped --shell in v16), so this must stay a
 * single command with no && or other shell operators.
 */
export default {
  'frontend/**/*.{ts,tsx,js,jsx,mjs,cjs,css,json,html}':
    'pnpm -C frontend exec prettier --write',
};
