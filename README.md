# axe-ui

A component library for **React** and **Angular**, built from one shared, framework-free core.

> The npm scope `@axe-ui` is a placeholder. To rename it, see [Renaming the npm scope](#renaming-the-npm-scope).

## How it fits together

```
   @axe-ui/core    (logic: options, class names, ARIA, behaviour)
   @axe-ui/tokens  (look: CSS variables + component CSS)
          │                         │
          ├─────────────┬───────────┘
          ▼             ▼
   @axe-ui/react   @axe-ui/angular   (thin wrappers, one per framework)
```

| Package                               | What it is                                                                         | Built with                             |
| ------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------- |
| [`@axe-ui/core`](packages/core)       | Headless component logic. No DOM, no framework. Unit tested in plain Node.         | tsdown                                 |
| [`@axe-ui/tokens`](packages/tokens)   | Design tokens as CSS custom properties (light and dark) plus each component's CSS. | tsdown + a small Node script           |
| [`@axe-ui/react`](packages/react)     | React 19 components.                                                               | tsdown                                 |
| [`@axe-ui/angular`](packages/angular) | Angular 22 standalone components, in the Angular Package Format.                   | Angular CLI (`@angular/build:library`) |
| `@axe-ui/typescript-config` (private) | Shared `tsconfig` presets.                                                         |                                        |
| `@axe-ui/eslint-config` (private)     | Shared ESLint rules.                                                               |                                        |

Because all behaviour lives in the core, a fix there reaches both frameworks. If a component ever needs to go
fully native in one framework, its wrapper can stop using the core without affecting the other.

## Using the packages in an app

React:

```tsx
import "@axe-ui/tokens/axe-ui.css"; // once, at the app root
import { Button } from "@axe-ui/react";

<Button variant="secondary" onClick={save}>
  Save
</Button>;
```

Angular:

```ts
// angular.json → "styles": ["node_modules/@axe-ui/tokens/dist/axe-ui.css", ...]
//   or in styles.css: @import "@axe-ui/tokens/axe-ui.css";
import { AxeButton } from "@axe-ui/angular";

@Component({
  imports: [AxeButton],
  template: `<button axeButton variant="secondary" (click)="save()">Save</button>`,
})
export class Toolbar {}
```

Dark theme: put `data-axe-theme="dark"` on `<html>` (or any container).

## Working on the repo

Requirements: **pnpm 11** (`npm i -g pnpm`). You do not need to install Node 24 yourself: the root
`package.json` asks pnpm to download Node 24 for this project only, so your global Node version doesn't matter.

```powershell
pnpm install
```

| Command                  | What it does                                                |
| ------------------------ | ----------------------------------------------------------- |
| `pnpm build`             | Builds every package (in dependency order, cached by Turbo) |
| `pnpm test`              | Runs every package's unit tests (Vitest)                    |
| `pnpm lint`              | ESLint on every package                                     |
| `pnpm check-types`       | TypeScript type check on every package                      |
| `pnpm storybook:react`   | React Storybook on http://localhost:6006                    |
| `pnpm storybook:angular` | Angular Storybook on http://localhost:6007                  |
| `pnpm format`            | Prettier on the whole repo                                  |
| `pnpm changeset`         | Record a change for the next release                        |

Run a task for one package with a filter, e.g. `pnpm turbo run test --filter=@axe-ui/react`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a component and release, and
[docs/BUILD_LOG.md](docs/BUILD_LOG.md) for a step-by-step record of how this repo was built (so you can rebuild
it from scratch).

## Renaming the npm scope

The scope appears only as text, so a project-wide find and replace of `@axe-ui/` with `@your-scope/` is enough,
followed by `pnpm install` (to refresh the lockfile). Check with `git grep "@axe-ui"` that nothing is left.
CSS class names (`axe-button`) and variables (`--axe-…`) are a separate prefix; keep or rename them as you like.
