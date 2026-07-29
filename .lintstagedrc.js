// Files under reactive-forms/ are handled by that directory's own lint-staged config.
// Entry scripts are invoked through node: the node_modules/.bin shims are POSIX
// symlinks in this repo and break on Windows.
module.exports = {
  '*': 'node node_modules/prettier/bin/prettier.cjs --write --ignore-unknown',
};
