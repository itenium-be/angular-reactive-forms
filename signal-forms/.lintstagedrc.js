const path = require('node:path');

const relative = file => path.relative(__dirname, file).split(path.sep).join('/');
const lintedByEslint = file => /^src\/.*\.(ts|html)$/.test(relative(file));
const quote = files => files.map(file => JSON.stringify(file)).join(' ');

// Entry scripts are invoked through node: the node_modules/.bin shims are POSIX
// symlinks in this repo and break on Windows.
module.exports = {
  'src/**/*.{ts,html}': files =>
    `node node_modules/eslint/bin/eslint.js --fix --no-warn-ignored --max-warnings=0 ${quote(files)}`,

  // ESLint already applies Prettier to src ts/html via eslint-plugin-prettier, and
  // lint-staged runs tasks for separate globs concurrently, so both touching one file races.
  '*': files => {
    const rest = files.filter(file => !lintedByEslint(file));
    if (!rest.length) return [];
    return `node node_modules/prettier/bin/prettier.cjs --write --ignore-unknown --ignore-path ../.prettierignore ${quote(rest)}`;
  },
};
