// Files under reactive-forms/ and signal-forms/ are handled by those directories'
// own lint-staged configs.
// Entry scripts are invoked through node: the node_modules/.bin shims are POSIX
// symlinks in this repo and break on Windows.
module.exports = {
  '*': 'node node_modules/prettier/bin/prettier.cjs --write --ignore-unknown',
};
