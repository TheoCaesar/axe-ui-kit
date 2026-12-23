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
  core/                 @nexa-ui/core      headless logic (no framework, no global document/window)
  tokens/               @nexa-ui/tokens    design tokens + component CSS
  react/                @nexa-ui/react     React wrappers (+ Storybook in .storybook/)
  angular/              @nexa-ui/angular   Angular wrappers (+ Storybook in .storybook/)
  typescript-config/    shared tsconfig presets (private)
  eslint-config/        shared ESLint rules (private)
apps/
  docs/                 @nexa-ui/docs      the website, with live examples (private, never on npm)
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
   - Style the class names the core produces, using only `var(--nexa-…)` tokens. Add new tokens to
     `src/tokens.ts` if needed. The build copies the file to `dist/components/` and appends it to `nexa-ui.css`.
3. **React** – `packages/react/src/<name>/<name>.tsx`
   - Call the core functions and spread their results onto JSX. Add `<name>.test.tsx` and
     `<name>.stories.tsx`, export from `src/index.ts`.
4. **Angular** – `packages/angular/src/lib/<name>/<name>.ts`
   - A standalone component or directive with signal `input()`s, feeding a `computed()` that calls the core.
     Prefer attribute selectors on native elements (`button[nexaButton]`) for accessibility. Add `<name>.spec.ts`
     and `<name>.stories.ts`, export from `src/public-api.ts`.

5. **Docs site** – `apps/docs/src/`
   - `content/components/<name>.mdx`: the page. The tables with all options are made from the packages by themselves.
   - `playgrounds/specs/<name>.tsx` and `playgrounds/angular/<name>.ng.ts`: "Try it", in both frameworks.
   - `examples/<name>/<example>.tsx` and `.ng.ts`: each example, in both frameworks. The page shows these files as code.
   - `components/previews.tsx`: the picture on the overview. The build stops when a piece is missing.

Then add a changeset (below). A change to the docs site alone needs none: it goes
online with your push to `main` ([docs/HOSTING.md](docs/HOSTING.md)).

## Recording changes (Changesets)

Every user-visible change needs a changeset:

```powershell
pnpm changeset
```

Pick the packages you changed, choose patch (bug fix), minor (new feature) or major (breaking change), and write
one line for the changelog. Commit the generated `.changeset/*.md` file with your change.

## Releasing to npm

1. Bring `dev` to `main` (`git push origin dev:main`), with changesets. GitHub runs the checks and opens the pull request "Version Packages", which raises
   the versions and writes the changelogs.
2. Merge that pull request. GitHub runs the checks again and publishes to npm (`.github/workflows/release.yml`).

[docs/PUBLISHING.md](docs/PUBLISHING.md) explains every step, from the npm account to later versions.

Notes:

- `@nexa-ui/angular` publishes its built `dist/` folder (`publishConfig.directory`), as Angular libraries must.
  pnpm rewrites `workspace:^` dependency ranges into real versions when packing.
- Packages are versioned independently. If you'd rather keep React and Angular on the same version, add them to
  `"fixed"` in `.changeset/config.json`.

## Conventions

- TypeScript strict mode everywhere; Prettier owns formatting (`pnpm format`).
- CSS classes use BEM with the `nexa-` prefix: `nexa-button`, `nexa-button--primary`.
- CSS variables use `--nexa-<group>-<name>`, e.g. `--nexa-color-primary`.
- One prefix everywhere, `nexa`: packages `@nexa-ui/*`, Angular classes `NexaButton`, selectors `nexaButton` and
  `nexa-input`, injection tokens `NEXA_…`, the theme attribute `data-nexa-theme`. React components have no prefix.
