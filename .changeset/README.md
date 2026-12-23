# Changesets

This folder holds "changesets": small markdown files that say which packages
changed and how (patch, minor or major), plus a line for the changelog.

- Add one with `pnpm changeset` after making a change that users will notice.
- `pnpm version-packages` turns all pending changesets into version bumps and
  CHANGELOG.md entries.
- `pnpm release` builds, tests and publishes the bumped packages to npm.

Each package is versioned on its own, so a fix in `@nexa-ui/react` doesn't force
a new `@nexa-ui/angular` release. Docs: https://github.com/changesets/changesets
