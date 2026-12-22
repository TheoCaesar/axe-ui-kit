# Contributing

## Setup

```powershell
npm i -g pnpm          # pnpm 11 or newer
pnpm install           # also downloads Node 24 for this project (see package.json → devEngines)
pnpm build             # build everything once
```

Before you push: `pnpm lint`, `pnpm check-types`, `pnpm test`.

## Repo layout

```
packages/
  core/                 @axe-ui/core      headless logic (no framework, no global document/window)
  tokens/               @axe-ui/tokens    design tokens + component CSS
  react/                @axe-ui/react     React wrappers (+ Storybook in .storybook/)
  angular/              @axe-ui/angular   Angular wrappers (+ Storybook in .storybook/)
  typescript-config/    shared tsconfig presets (private)
  eslint-config/        shared ESLint rules (private)
.changeset/             pending release notes (Changesets)
docs/BUILD_LOG.md       how this repo was built, step by step
turbo.json              task pipeline (what depends on what, what gets cached)
```

## Adding a component (the recipe)

Use Button as the reference: every new component touches the same four places.

1. **Core** – `packages/core/src/<name>/<name>.ts`
   - Options type and defaults, a `get<Name>ClassName()`, a `get<Name>Attributes()` and any behaviour
     (keyboard handling, state machines) as plain functions.
   - No `document`, `window`, React or Angular imports. The core's tsconfig has no DOM types, so the type
     checker will complain if you try. Behaviour that needs an element (like `attachMenu`) takes it as an
     argument typed with a small interface of just the parts it uses, and returns a cleanup function.
   - Something that pops up? Reuse `positionFloating`, `openLayer`, `createHoverIntent` and `attachSwipe`.
   - Tests next to it in `<name>.test.ts`, export it from `src/index.ts`.
2. **Tokens** – `packages/tokens/src/components/<name>.css`
   - Style the class names the core produces, using only `var(--axe-…)` tokens. Add new tokens to
     `src/tokens.ts` if needed. The build copies the file to `dist/components/` and appends it to `axe-ui.css`.
3. **React** – `packages/react/src/<name>/<name>.tsx`
   - Call the core functions and spread their results onto JSX. Add `<name>.test.tsx` and
     `<name>.stories.tsx`, export from `src/index.ts`.
4. **Angular** – `packages/angular/src/lib/<name>/<name>.ts`
   - A standalone component or directive with signal `input()`s, feeding a `computed()` that calls the core.
     Prefer attribute selectors on native elements (`button[axeButton]`) for accessibility. Add `<name>.spec.ts`
     and `<name>.stories.ts`, export from `src/public-api.ts`.

Then add a changeset (below).

## Recording changes (Changesets)

Every user-visible change needs a changeset:

```powershell
pnpm changeset
```

Pick the packages you changed, choose patch (bug fix), minor (new feature) or major (breaking change), and write
one line for the changelog. Commit the generated `.changeset/*.md` file with your change.

## Releasing to npm

1. `pnpm version-packages` – applies the changesets: bumps versions, updates `CHANGELOG.md` files and internal
   dependency ranges. Review and commit.
2. `npm login` (once per machine), then `pnpm release` – builds, lints, tests and type-checks everything, then
   publishes every package whose version is not on npm yet.

Notes:

- `@axe-ui/angular` publishes its built `dist/` folder (`publishConfig.directory`), as Angular libraries must.
  pnpm rewrites `workspace:^` dependency ranges into real versions when packing.
- Packages are versioned independently. If you'd rather keep React and Angular on the same version, add them to
  `"fixed"` in `.changeset/config.json`.

## Conventions

- TypeScript strict mode everywhere; Prettier owns formatting (`pnpm format`).
- CSS classes use BEM with the `axe-` prefix: `axe-button`, `axe-button--primary`.
- CSS variables use `--axe-<group>-<name>`, e.g. `--axe-color-primary`.
