# Build log: how this repo was made

A step-by-step record of how the nexa-ui monorepo was set up, so you can rebuild it from scratch. Each step says
**what** was done, **why**, and **how** (exact commands and the important settings). The complete file contents
are in the repo itself; this log points you to them and explains the choices.

Built on 16 December 2026 on Windows 11 with pnpm 11.25.0. Versions below were the latest stable ones that day.

---

## Step 0. The goal and the architecture

**What:** one repo that publishes a component library for React and Angular to npm.

**Why this shape ("Option A"):** writing every component twice means fixing every bug twice. Instead:

- `@nexa-ui/core` holds what is the same in every framework: options, defaults, CSS class names, ARIA attributes,
  behaviour. It is plain TypeScript with no DOM and no framework, so it can't accidentally depend on React or
  Angular.
- `@nexa-ui/tokens` holds the look: design tokens as CSS custom properties, plus each component's CSS. Both
  frameworks load the same stylesheet.
- `@nexa-ui/react` and `@nexa-ui/angular` are thin wrappers that map the core onto each framework.

If one component later needs to be fully native in one framework, that wrapper can stop using the core for it.
Each package gets its own version number, so that is possible without forcing releases of the others.

**How:** a pnpm workspace (several packages in one repo) driven by Turborepo (runs tasks in the right order and
caches results).

---

## Step 1. Start from the Turborepo starter

**What:** generated the base repo.

```powershell
npx create-turbo@latest
# chose pnpm as the package manager
```

**Why:** it gives a working pnpm workspace, `turbo.json`, shared TypeScript and ESLint config packages, and git.

It produced `apps/web`, `apps/docs` (two Next.js demo apps), `packages/ui` (demo React components),
`packages/typescript-config` and `packages/eslint-config`.

---

## Step 2. Remove the starter demo code

**What:** deleted `apps/web`, `apps/docs`, `packages/ui`, the Next.js tsconfig (`nextjs.json`) and ESLint config
(`next.js`), and removed `"apps/*"` from `pnpm-workspace.yaml`.

```powershell
git rm -r apps packages/ui packages/typescript-config/nextjs.json packages/eslint-config/next.js packages/eslint-config/react-internal.js packages/eslint-config/README.md
```

**Why:** a library repo has no apps. Storybook (step 9) is where components are viewed instead. The shared config
packages were kept and rewritten.

---

## Step 3. Pin Node 24 and TypeScript 6

**What:** in the root `package.json`:

```json
"engines": { "node": "^24.15.0" },
"devEngines": {
  "runtime": { "name": "node", "version": "^24.15.0", "onFail": "download" }
},
"devDependencies": { "typescript": "6.0.3", ... }
```

**Why:**

- Angular 22, Vitest 5, tsdown and Changesets all require Node 22 or 24+. The laptop had Node 20 (via nvm-windows).
  `devEngines.runtime` makes **pnpm download Node 24 for this project only** and use it for every script, so the
  global Node version doesn't matter and nothing on the machine changes. You can check it with
  `pnpm exec node -v` (prints v24.x).
- The starter came with TypeScript 7 (the new Go-based compiler). The Angular compiler only supports
  TypeScript `>=6.0 <6.1` (see `npm view @angular/compiler-cli peerDependencies`), and typescript-eslint also
  stops at `<6.1`. So the whole repo uses TypeScript 6.0.3. Revisit when Angular supports 7.

**How to check versions yourself:**

```powershell
npm view @angular/compiler-cli peerDependencies
npm view typescript-eslint peerDependencies
```

---

## Step 4. Shared TypeScript config (`packages/typescript-config`)

**What:** renamed to `@nexa-ui/typescript-config` and created four presets:

| File                   | Used by      | Key settings                                                                                  |
| ---------------------- | ------------ | --------------------------------------------------------------------------------------------- |
| `base.json`            | everything   | `strict`, `noUncheckedIndexedAccess`, `module: ESNext`, `moduleResolution: Bundler`, `ES2022` |
| `library.json`         | core, tokens | `lib: ["ES2022"]` (**no DOM**), `types: []`                                                   |
| `react-library.json`   | react        | `jsx: react-jsx`                                                                              |
| `angular-library.json` | angular      | `experimentalDecorators`, `strictTemplates` and the other strict Angular compiler options     |

**Why:** every package extends one preset, so compiler rules stay the same everywhere. `library.json` leaves out
the DOM types on purpose: if someone writes `document` in the core, the type check fails. That is how the core
stays framework- and DOM-free.

`moduleResolution: Bundler` is used because every package is compiled by a bundler (tsdown or the Angular CLI),
so source files can import without `.js` extensions.

---

## Step 5. Shared ESLint config (`packages/eslint-config`)

**What:** renamed to `@nexa-ui/eslint-config`, replaced the Babel parser with
[typescript-eslint](https://typescript-eslint.io), and exposed two configs:

- `base.js`: `@eslint/js` recommended + `typescript-eslint` recommended + `eslint-config-prettier` +
  `eslint-plugin-turbo` + `only-warn`.
- `react.js`: base + `eslint-plugin-react-hooks` (Rules of Hooks).

Each package has a one-line `eslint.config.js` that imports one of them, and a `lint` script
`eslint . --max-warnings 0`.

**Why:** typescript-eslint understands TypeScript properly. `eslint-config-prettier` switches off style rules so
ESLint and Prettier never fight. `only-warn` shows problems as warnings in the editor, while
`--max-warnings 0` still fails the build on any warning.

---

## Step 6. `@nexa-ui/core` (packages/core)

**What:** the headless Button: `src/button/button.ts`.

- `ButtonOptions` (`variant`, `size`, `type`, `disabled`, `loading`, `fullWidth`) and `BUTTON_DEFAULTS`.
- `resolveButtonOptions()` fills in defaults.
- `getButtonClassName()` → `"nexa-button nexa-button--primary nexa-button--md"` (BEM class names).
- `getButtonAttributes()` → `type`, `disabled`, `aria-busy`, `aria-disabled`, `data-variant`, `data-size`.
- `isButtonInert()` and `createButtonClickHandler()`: a loading or disabled button ignores clicks.
- `src/utils/cx.ts`: tiny class-name joiner.

**Build:** [tsdown](https://tsdown.dev) (the successor of tsup, built on Rolldown) → `dist/index.js` (ESM) +
`dist/index.d.ts`. Config in `tsdown.config.ts`; `fixedExtension: false` makes it emit `.js` instead of `.mjs`
(the package is `"type": "module"`, so `.js` is already ESM).

**Tests:** Vitest in the Node environment, `src/button/button.test.ts`.

**package.json essentials:**

```json
"type": "module",
"sideEffects": false,
"exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } },
"files": ["dist"],
"publishConfig": { "access": "public" },
"scripts": {
  "build": "tsdown", "dev": "tsdown --watch", "test": "vitest run",
  "lint": "eslint . --max-warnings 0", "check-types": "tsc --noEmit"
}
```

**Why ESM only:** in 2026 every current bundler and Node version reads ESM; shipping CommonJS too would double
the output for no gain. `sideEffects: false` lets apps tree-shake unused components.

---

## Step 7. `@nexa-ui/tokens` (packages/tokens)

**What:**

- `src/tokens.ts`: all design values (colours, spacing, radius, font, motion) as one typed object, plus
  `darkTokens` overrides.
- `src/css-vars.ts`: `toCssVariables()` turns them into `--nexa-color-primary: #4f46e5;` lines, `cssVar()` gives
  `var(--nexa-color-primary)`.
- `src/components/button.css`: Button styles, using only token variables.
- `scripts/build-css.ts`: writes `dist/tokens.css` (`:root` + `[data-nexa-theme="dark"]`), copies each component
  CSS to `dist/components/`, and concatenates everything into `dist/nexa-ui.css`.

**Build:** `tsdown && node scripts/build-css.ts`. Node 24 runs `.ts` files directly (type stripping), so no extra
tool is needed. The tsconfig has `allowImportingTsExtensions` because the script imports `../src/tokens.ts`.

**Exports:** `.` (JS tokens), `./tokens.css`, `./nexa-ui.css`, `./components/*.css`. `sideEffects: ["**/*.css"]`
tells bundlers not to drop CSS imports.

**Why CSS variables:** they work in every framework with no build step on the app side, and theming is just
overriding variables (that is how the dark theme works).

---

## Step 8. `@nexa-ui/react` (packages/react)

**What:** `src/button/button.tsx`, a `Button` component that calls the core and spreads its class names and
attributes onto a `<button>`. React 19 style: `ref` is a normal prop (no `forwardRef`).

- Build: tsdown, with `deps: { neverBundle: [/^react/, /^@nexa-ui\//] }` so React and our own packages are never
  copied into the bundle (the app installs them once).
- `react` and `react-dom` are **peerDependencies** (the app provides them) and also devDependencies (for tests
  and Storybook). `@nexa-ui/core` and `@nexa-ui/tokens` are dependencies with `workspace:^`.
- Tests: Vitest + jsdom (a fake browser DOM) + Testing Library, in `src/button/button.test.tsx`.
  `vitest.config.ts` adds `@vitejs/plugin-react`.

**Why `workspace:^`:** inside the repo it links to the local package; when publishing, pnpm replaces it with the
real version range (e.g. `^0.1.0`).

---

## Step 9. `@nexa-ui/angular` (packages/angular)

**What:** `src/lib/button/button.ts`, a `NexaButton` component with selector `button[nexaButton]` (used as an
attribute on a native button, like Angular Material). Signal `input()`s feed a `computed()` that calls the core;
host bindings set `class`, `type`, `disabled` and ARIA attributes. A capture-phase click listener stops the
user's `(click)` handlers while the button is loading.

**Build: the Angular CLI library builder, not standalone ng-packagr.** `ng-packagr` 22.3 is marked deprecated on
npm with the message "Use the Angular CLI library builder (@angular/build:library) instead". So the package has
its own small `angular.json` (mirroring what `ng generate library` creates):

```json
"build": {
  "builder": "@angular/build:library",
  "defaultConfiguration": "production",
  "options": { "tsConfig": "tsconfig.lib.json", "outputPath": "dist", "allowedNonPeerDependencies": ["^@nexa-ui/"] },
  "configurations": { "production": {}, "development": { "compilationMode": "full", "declarationMap": true } }
},
"test": { "builder": "@angular/build:unit-test", "options": { "tsConfig": "tsconfig.spec.json" } }
```

- The builder reads the entry point from `package.json` → `"exports": { ".": "./src/public-api.ts" }` and writes a
  ready-to-publish package (Angular Package Format) to `dist/`, including a rewritten `package.json`.
- `tsconfig.lib.json` sets `compilationMode: "partial"`, which is required for libraries published to npm.
- `allowedNonPeerDependencies` permits `@nexa-ui/core` and `@nexa-ui/tokens` as normal dependencies.
- `publishConfig.directory: "dist"` makes pnpm (and so Changesets) publish the built folder.
- Tests: `ng test` runs the official `@angular/build:unit-test` builder, which uses **Vitest** + jsdom.

**Scripts:** `build: ng build`, `test: ng test --watch=false`, `check-types: tsc --noEmit -p tsconfig.spec.json`.

**Install:**

```powershell
pnpm --filter @nexa-ui/angular add -D @angular/cli @angular/build @angular/core @angular/common @angular/compiler @angular/compiler-cli @angular/platform-browser @angular/animations rxjs vitest jsdom typescript@6.0.3
```

`@angular/animations` is only needed by Storybook's Angular renderer.

---

## Step 10. Storybook

**What:** a Storybook per framework, living inside each wrapper package in `.storybook/`.

- React: framework `@storybook/react-vite`. Stories in `src/**/*.stories.tsx`. Port 6006.
- Angular: framework `@analogjs/storybook-angular` (Vite-based, by the Analog team) with
  `experimentalZoneless: true`. Stories in `src/**/*.stories.ts`. Port 6007.
- Both `preview.ts` files import `@nexa-ui/tokens/nexa-ui.css`, exactly like a real app would.

**Why two Storybooks:** each framework needs its own renderer. The official `@storybook/angular` framework still
runs on webpack; Analog's runs on Vite like the React one, so both start fast. Angular 22 is zoneless by default,
so zone.js isn't installed.

**Run:** `pnpm storybook:react` / `pnpm storybook:angular`. Static builds: `pnpm turbo run build-storybook`.

---

## Step 11. Turborepo pipeline (`turbo.json`)

```json
"build":           { "dependsOn": ["^build"], "outputs": ["dist/**"], "inputs": ["$TURBO_DEFAULT$", "!**/*.stories.*", "!**/*.test.*", "!.storybook/**"] },
"test":            { "dependsOn": ["^build"], "outputs": [] },
"lint":            { "dependsOn": ["^build"] },
"check-types":     { "dependsOn": ["^build"] },
"dev":             { "dependsOn": ["^build"], "cache": false, "persistent": true },
"storybook":       { "dependsOn": ["^build"], "cache": false, "persistent": true },
"build-storybook": { "dependsOn": ["^build"], "outputs": ["storybook-static/**"] }
```

**Why:** `^build` means "build my dependencies first". The wrappers import `@nexa-ui/core` from its `dist/`, so
core must be built before react or angular can be tested or type-checked. Turbo caches each task's output, so
re-running with no changes is instant. Changing a story or a test doesn't invalidate the library build.

---

## Step 12. Changesets (versioning and publishing)

**What:** `pnpm add -Dw @changesets/cli`, then `.changeset/config.json` written by hand (the interactive
`changeset init` prompt doesn't work in a non-interactive shell; the file is identical to what it writes, except
`"access": "public"`).

Root scripts:

```json
"changeset": "changeset",
"version-packages": "changeset version",
"release": "turbo run build lint test check-types && changeset publish"
```

**Why:** Changesets lets each change record which packages it affects and how (patch/minor/major). At release time
it bumps versions, writes changelogs, and publishes only what changed, which is what "version packages
independently" needs. `access: public` is required for scoped packages (`@nexa-ui/...`) to be public on npm.

Check what would be published: `pnpm exec changeset publish-plan`.

---

## Step 13. pnpm settings (`pnpm-workspace.yaml`)

- `packages: ["packages/*"]`.
- `allowBuilds`: pnpm 11 blocks dependency install scripts unless approved. `esbuild: true` (it downloads its
  binary). `@parcel/watcher`, `lmdb` and `msgpackr-extract` are `false`: they ship prebuilt binaries, the build
  works without their scripts.
- `minimumReleaseAgeExclude`: pnpm 11 refuses package versions published very recently (a supply-chain safety
  delay). Because we chose the newest versions, pnpm itself added these exceptions during install. Once the
  versions are older than the delay, the entries can be removed.

---

## Step 14. Formatting and ignores

- `.prettierrc.json` (`printWidth: 110`) and `.prettierignore` (lockfile, build output, `.vscode`, `AGENTS.md`).
- `.gitignore` additions: `storybook-static`, `.angular` (Angular CLI cache), `*.tgz`, `*.tsbuildinfo`.

---

## Step 15. Verify

```powershell
pnpm install
pnpm turbo run build test lint check-types build-storybook
```

Result on 16 Dec 2026: 18 of 18 tasks successful; both Storybooks built with 6 Button stories each.

The Angular publish output was checked with `pnpm pack` in `packages/angular`: the tarball contains `fesm2022/`,
`types/` and a `package.json` whose `workspace:^` ranges were replaced with `^0.0.0`.

---

## Rebuilding from scratch (short version)

1. `npx create-turbo@latest` → pnpm.
2. Delete the demo apps and `packages/ui` (step 2).
3. Root `package.json`: `devEngines.runtime` Node 24, TypeScript 6.0.3, scripts (steps 3, 12).
4. Write the tsconfig presets and ESLint config (steps 4, 5).
5. Create `core`, `tokens`, `react`, `angular` with the files described in steps 6 to 9.
6. Add Storybook config (step 10), `turbo.json` (step 11), `.changeset/config.json` (step 12).
7. `pnpm install`, approve builds (step 13), run step 15.

---

# Part 2: components

Every component follows the recipe in `CONTRIBUTING.md` (core → tokens → React → Angular). The feature lists were
taken from the components of the big kits (Angular Material, MUI, Radix/shadcn, Chakra) and the keyboard rules
from the WAI-ARIA Authoring Practices Guide (APG, https://www.w3.org/WAI/ARIA/apg/), the reference for how
accessible widgets should behave.

After each component, the same check runs from the repo root:

```powershell
pnpm exec prettier --write "packages/*/src/**"
pnpm turbo run build test lint check-types build-storybook
```

---

## Step 16. Shared pieces for the new components

**What:**

- `packages/core/src/utils/`: `resolve.ts` (`resolveOptions(defaults, options)`, the defaults-filling that Button
  did by hand, now reusable), `id.ts` (`createId("nexa-input")` → `"nexa-input-1"`, unique ids for linking labels
  and descriptions), `keys.ts` (named `KeyboardEvent.key` values).
- `packages/react/src/utils/`: `useControllableState` (one hook that makes every component work both controlled
  and uncontrolled) and `mergeRefs` (keep an internal ref and still forward the user's `ref`).
- New tokens in `packages/tokens/src/tokens.ts`: border colours, `surface-muted`/`surface-raised`, `overlay`,
  `success`, `font-size-xs`, `motion-duration-normal`, `shadow-sm`/`shadow-lg`, `z-overlay`, with dark-theme values.
- `@angular/forms` added to the Angular package (dev dependency for building and tests, peer dependency for
  apps, because the app must have exactly one copy):

```powershell
cd packages/angular
pnpm add -D @angular/forms@22.3.3
# then by hand in package.json → "peerDependencies": { "@angular/forms": "^22.0.0" }
```

**Why:** controlled vs uncontrolled: in React a form control is _controlled_ when the parent passes `value` and
updates it from `onValueChange`, and _uncontrolled_ when you give a `defaultValue` and let the component keep its
own state. Kits like MUI and Radix support both; doing it in one hook keeps every component consistent.

`@angular/forms` contains `ControlValueAccessor` (CVA), the interface that lets `[formControl]`, `formControlName`
and `[(ngModel)]` talk to a custom component: Angular calls `writeValue()` to push a value in, and the component
calls the function given to `registerOnChange()` when the user changes it.

---

## Step 17. Input

**What:** `@nexa-ui/core` `src/input/input.ts`, `@nexa-ui/tokens` `src/components/input.css`, React
`src/input/input.tsx`, Angular `src/lib/input/input.ts`, each with tests and stories.

Features: variants `outline | filled | underline`, sizes `sm | md | lg`, label, helper text, error text (replaces
the helper while `invalid`), required marker, prefix and suffix slots, clear button (and Escape clears, like a
search box), loading spinner (`aria-busy`), character counter (`maxLength` + `showCount`), disabled, readonly,
full width.

**How it is wired:**

- The core computes the root class list, the ids of the parts (`getInputIds`) and the native input's attributes.
  `aria-describedby` points at whichever of helper/error text is visible, plus the counter, so screen readers read
  them after the label.
- React: `<Input label="Email" value={v} onValueChange={setV} />` or `defaultValue="…"`. The internal `<input>` is
  always rendered with a value from `useControllableState`, which is what lets the clear button work in both modes.
  `ref` and unknown props (`type`, `name`, `autoComplete`, …) go to the native `<input>`.
- Angular: `<nexa-input label="Email" [formControl]="ctrl" />`, `[(ngModel)]` or `[(value)]`. Instead of providing
  `NG_VALUE_ACCESSOR`, the component injects `NgControl` and sets `ngControl.valueAccessor = this` (the Angular
  Material technique). That gives it the control, so in `ngDoCheck` it turns itself invalid once the control is
  invalid and touched, and shows the required marker when the control has `Validators.required`.
  Slots are any element with a `nexaPrefix` / `nexaSuffix` attribute (`<ng-content select="[nexaPrefix]">`).

**Check:**

```powershell
pnpm exec prettier --write "packages/*/src/**"
pnpm turbo run build test lint check-types build-storybook
```

Result: 18 of 18 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Input component (core, tokens, React, Angular)"
```

A changeset (`.changeset/add-input.md`) was written by hand instead of with `pnpm changeset`, which asks questions
interactively. It is the same file the prompt would produce.

---

## Step 18. Checkbox

**What:** `@nexa-ui/core` `src/checkbox/checkbox.ts`, `@nexa-ui/tokens` `src/components/checkbox.css`, React
`src/checkbox/checkbox.tsx`, Angular `src/lib/checkbox/checkbox.ts`, each with tests and stories.

Features: checked, unchecked and **indeterminate** (`CheckedState = boolean | "indeterminate"`, the Radix
convention), variants `solid | outline`, sizes `sm | md | lg`, label after or before the box (`labelPosition`),
helper and error text, required marker, disabled, readonly, invalid, and `getGroupCheckedState([...])` for a
"select all" parent (all → checked, none → unchecked, some → indeterminate; see the `SelectAll` story).

**Why a real `<input type="checkbox">`:** the browser then handles Space, focus, form submission (`name`/`value`)
and the screen-reader role for free. The input is stretched over a styled `<span>` with `opacity: 0`, so clicks
land on it and `:focus-visible` on it lights up the box.

**Details worth knowing:**

- `indeterminate` is a DOM _property_ with no HTML attribute. React sets it in a `useEffect` through a ref;
  Angular binds the property directly with `[indeterminate]`. `aria-checked="mixed"` is added too.
- Clicking an indeterminate checkbox makes it checked (the APG rule): `getNextCheckedState()`.
- Read-only: native checkboxes have no `readonly`, so the click is cancelled (`preventDefault()` in Angular;
  React ignores the change and puts the controlled value back) and `aria-readonly="true"` is set. Unlike
  `disabled`, it stays focusable and is still submitted with the form.
- The helper/error text sits outside the `<label>`, so it is not read as part of the name, only as the
  description (`aria-describedby`).
- Angular forms: the value is `true`/`false`. With `Validators.requiredTrue` the required marker appears and the
  box turns red once touched.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Checkbox component (core, tokens, React, Angular)"
```

---

## Step 19. Dialog

**What:** `@nexa-ui/core` `src/dialog/dialog.ts` plus two shared helpers, `src/utils/focus.ts` and
`src/utils/scroll-lock.ts`; `@nexa-ui/tokens` `src/components/dialog.css`; React `src/dialog/dialog.tsx`; Angular
`src/lib/dialog/dialog.ts`; tests and stories for each.

Features: modal and non-modal (`modal={false}`: no backdrop, no trap, page stays usable), `role` `dialog` or
`alertdialog`, sizes `sm | md | lg | xl | full`, placement `center | top`, `scrollBehavior` `inside` (the body
scrolls) or `outside` (the whole overlay scrolls), title and description wired to `aria-labelledby` /
`aria-describedby`, close button, `closeOnEscape`, `closeOnBackdropClick`, initial focus (`data-autofocus`, else the
first focusable element that is not the ×), focus returned to the trigger, scroll lock, nested dialogs, a short
enter animation that respects `prefers-reduced-motion`.

**How the behaviour works (APG dialog pattern):**

- **Focus trap**: a `keydown` listener on `document` catches Tab. `getFocusTrapTarget(tabbables, active, shift,
panel)` says where focus must go when Tab would leave the dialog (last → first, first → last); otherwise the
  browser moves focus normally. A `focusin` listener pulls focus back if it escapes some other way (a click on
  the page behind).
- **Scroll lock**: `lockScroll(document.body, scrollbarWidth)` sets `overflow: hidden` and pads the body by the
  scrollbar's width so the page doesn't jump. It counts locks, so closing an inner dialog doesn't unlock the page
  while the outer one is still open.
- **Nested dialogs**: `dialogStack` lists open dialogs in order. Escape, Tab and the focus guard only act for
  the topmost one.
- **Backdrop click**: closes only if the press started _and_ ended on the overlay, so selecting text inside and
  releasing outside doesn't close it.
- **Escape inside a field**: listeners skip events that were already handled (`event.defaultPrevented`), so
  Escape in a clearable Input clears the field instead of closing the dialog.
- **Portal**: the dialog is rendered into `document.body`, so a parent's `overflow: hidden` or `z-index` can't
  clip it. React uses `createPortal`. Angular renders the overlay in place and then moves the node to `<body>`;
  Angular still removes it on close (its renderer calls `node.remove()`), and the teardown removes it if the
  component is destroyed while open.

Why the core helpers take arrays instead of DOM elements: the core has no DOM types (see Step 0). The wrappers
query the DOM (`panel.querySelectorAll(FOCUSABLE_SELECTOR)`) and pass plain arrays; the core decides. This also
makes them testable with plain objects.

**API:**

- React (compound components, like Radix/shadcn): `<Dialog open onOpenChange defaultOpen>`, `<DialogTrigger>`,
  `<DialogContent size placement scrollBehavior role modal closeOnEscape closeOnBackdropClick showCloseButton
initialFocus finalFocus onEscapeKeyDown container>`, `<DialogTitle>`, `<DialogDescription>`, `<DialogBody>`,
  `<DialogFooter>`, `<DialogClose>`.
- Angular: `<nexa-dialog #dlg [(open)] (closed)>` with directives `[nexaDialogTrigger]="dlg"`, `nexaDialogTitle`,
  `nexaDialogDescription`, `nexaDialogBody`, `nexaDialogFooter`, `nexaDialogClose="result"`. `(closed)` emits the
  close button's value, like Angular Material's `afterClosed()`. Import them all at once with `NEXA_DIALOG`.
  The role input is called `dialogRole`: an input called `role` would also put `role="…"` on the `<nexa-dialog>`
  host element, because Angular sets static attributes on the host too.

Angular detail: the open/close work runs in `afterRenderEffect`, which runs after Angular has updated the DOM, so
the overlay element exists when focus is moved into it. Its cleanup function is the teardown.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Dialog component (core, tokens, React, Angular)"
```

---

## Step 20. Tabs

**What:** `@nexa-ui/core` `src/tabs/tabs.ts`, `@nexa-ui/tokens` `src/components/tabs.css`, React `src/tabs/tabs.tsx`,
Angular `src/lib/tabs/tabs.ts`, with tests and stories.

Features: variants `line | enclosed | pills`, sizes `sm | md | lg`, `orientation` `horizontal | vertical`,
`activationMode` `automatic | manual`, `fitted` (tabs share the width), disabled tabs, `loop`, `dir="rtl"`,
first enabled tab selected by default, panels stay mounted (hidden) so their state survives switching.

**Keyboard (APG tabs pattern):**

- Only one tab is in the page's Tab order: the selected one (or the first enabled one). This is called a
  _roving tabindex_: that tab has `tabindex="0"`, the others `-1`. Tab moves from the tab list straight to the panel.
- Left/Right (Up/Down when vertical) move between tabs, skipping disabled ones and wrapping around unless
  `loop` is off; Home/End jump to the ends. In RTL, Left means "next".
- **Automatic activation** selects a tab as soon as it gets focus (fine when panels are cheap to show).
  **Manual activation** only moves focus; Enter or Space selects (useful when showing a panel is slow, e.g. it
  loads data). Enter/Space need no code: the tabs are `<button>`s, so the browser turns them into clicks.

The core turns a key into an action (`getTabsKeyAction`) and an action into the next index (`getNextTabIndex`).
The wrappers find the current tab, focus the next one and, in automatic mode, select it.

**API:**

- React: `<Tabs value defaultValue onValueChange …options>`, `<TabsList aria-label>`, `<TabsTrigger value
disabled>`, `<TabsPanel value>`. Which tabs exist is read from the DOM after render (`useLayoutEffect`), which is
  how Tabs knows the first enabled tab without making you pass a list.
- Angular: `<nexa-tabs [(value)] …options>`, `nexaTabList`, `button[nexaTab] value`, `nexaTabPanel value`
  (`NEXA_TABS` imports all four). The root finds its tabs with `contentChildren(NexaTab, { descendants: true })`
  and ignores tabs that belong to a nested `<nexa-tabs>`.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Tabs component (core, tokens, React, Angular)"
```

---

## Step 21. Document the components

**What:** a "Components" table in `README.md` listing each component's React and Angular names and features.

```powershell
pnpm exec prettier --write README.md
git add README.md docs/BUILD_LOG.md
git commit -m "Document the component set in the README"
```

### Not built yet (ideas for later)

Things some big kits have that these components don't yet: a password show/hide toggle and input masks (Input),
checkbox groups with a shared `name` (Checkbox), exit animations and a service API such as Material's
`MatDialog.open(Component)` (Dialog), an animated sliding indicator, closable/reorderable tabs and lazy panels
(Tabs).

---

## Step 22. Fix: dialogs showed an empty scrollbar

**Symptom:** in Storybook, dialogs showed a vertical scrollbar in the body although there was nothing to scroll.

**How it was found:** open the dialog, then in the browser's DevTools console compare the body's
`scrollHeight` with its `clientHeight` (175 vs 174) and look for the child that sticks out:

```js
const body = document.querySelector(".nexa-dialog__body");
const bottom = body.getBoundingClientRect().bottom;
[...body.querySelectorAll("*")].filter((el) => el.getBoundingClientRect().bottom > bottom);
// → span.nexa-checkbox__box
```

**Cause:** CSS's default `box-sizing: content-box` adds padding and border _on top of_ `width`/`height`. The
checkbox box is `height: 100%` (18px) with a 2px border, so it was really 22px tall and stuck 1px out of the
dialog body. The body has `overflow-y: auto`, and any overflow, even 1px, makes the browser show a scrollbar.
Most apps hide this kind of bug with a global CSS reset (`* { box-sizing: border-box }`), but Storybook and
many apps don't have one. The same problem would have made `fullWidth` buttons and the dialog panel (`width: 100%`
plus padding) wider than their container on small screens.

**Fix:** every component stylesheet in `packages/tokens/src/components/` now sets `box-sizing: border-box` on its
own root and everything inside it, so the components don't depend on the app having a reset. The dialog body also
got `padding: var(--nexa-space-1)` with an equal negative margin: the layout doesn't move, but focus rings of
full-width fields are no longer cut off at the edges of a scrolling body.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful. In both
Storybooks the default dialog now measures `scrollHeight === clientHeight` (178 = 178) and shows no scrollbar.

```powershell
git add -A ':!.vscode'
git commit -m "Fix empty scrollbar in dialogs (box-sizing in component styles)"
```

---

## Step 23. Tabs: icons and badges

**What:** tabs can show an icon and a badge (a count such as "12", or a word such as "New"), like Material's and
MUI's tabs. Changed files: `packages/core/src/tabs/tabs.ts`, `packages/tokens/src/components/tabs.css`, the React
and Angular tabs, their tests and stories (new stories: WithIconsAndBadges, IconsOnTop, IconsWithPills, IconOnly).

- `iconPosition` on the tabs root: `start` (default), `end`, `top` or `bottom`. `top` is the stacked look
  of mobile bottom navigation and Material's icon tabs; there the badge moves to the icon's top-right shoulder.
- Icon-only tabs: leave out the label and give the tab an `aria-label`. Icons are always `aria-hidden`, because
  a picture of an envelope says nothing to a screen reader; the label or `aria-label` names the tab.
- Badges: `getTabBadgeText(value, max = 99)` in the core shows numbers above `max` as "99+" and hides 0 (MUI's
  Badge does the same). The badge text becomes part of the tab's name, e.g. "Inbox 12". A space is put before
  the badge so screen readers don't read "Inbox12".

**API:**

```tsx
// React
<Tabs iconPosition="top">
  <TabsList aria-label="Mail">
    <TabsTrigger value="inbox" icon={<InboxIcon />} badge={12}>
      Inbox
    </TabsTrigger>
    <TabsTrigger value="home" icon={<HomeIcon />} aria-label="Home" />
  </TabsList>
</Tabs>
```

```html
<!-- Angular -->
<nexa-tabs iconPosition="top">
  <div nexaTabList aria-label="Mail">
    <button nexaTab value="inbox">
      <svg nexaTabIcon>…</svg>Inbox<span nexaTabBadge [count]="12"></span>
    </button>
    <button nexaTab value="home" iconOnly aria-label="Home"><svg nexaTabIcon>…</svg></button>
  </div>
</nexa-tabs>
```

Angular can't detect "no label" in a directive on a `<button>` the way React can check `children`, so icon-only
tabs say so with the `iconOnly` attribute. CSS `order` puts icon, label and badge in place, so in Angular the
order you write them in doesn't matter.

**Not included on purpose:** a numbered "1 → 2 → 3" look. That is a Stepper (progress through steps, with
completed/active/error states and its own ARIA), a separate component, not a Tabs variant.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful.

```powershell
git add -A ':!.vscode'
git commit -m "Tabs: add icons and badges"
```

---

## Step 24. Switch

**What:** `@nexa-ui/core` `src/switch/switch.ts`, `@nexa-ui/tokens` `src/components/switch.css`, React
`src/switch/switch.tsx`, Angular `src/lib/switch/switch.ts`, each with tests and stories. New status colour
tokens in `packages/tokens/src/tokens.ts` (used by this and the next components).

Features: sizes `sm | md | lg`, colours `primary | success | danger`, label after or before (`labelPosition`),
check/cross icons in the thumb (`showIcons`, the Material 3 look), `loading` (spinner in the thumb, toggling
blocked; for settings saved to a server), helper and error text, required marker, disabled, readonly, invalid.

**Why a switch is not just a checkbox:** a switch means "this takes effect now" (Wi-Fi on/off), a checkbox
means "this is part of a form you submit". Screen readers say "switch, on" instead of "checkbox, checked". The
APG pattern (https://www.w3.org/WAI/ARIA/apg/patterns/switch/) only needs `role="switch"` and a checked state.

**How it is wired:**

- The element is `<input type="checkbox" role="switch">`, so Space, focus, `name`/`value` form submission and
  `required` come from the browser. The core adds `aria-checked` (some older screen readers only read that on
  `role="switch"`) and `getSwitchKeyAction("Enter") → "toggle"`, because the APG allows Enter as well.
- `isSwitchLocked()` is true while disabled, readonly or loading. A locked switch stays focusable (except
  disabled) but cancels the click, the same trick as the readonly checkbox.
- The thumb slides with `transform: translateX(...)` computed from CSS variables (`--_track-w`, `--_thumb`,
  `--_pad`), so each size only sets three numbers. Under `[dir="rtl"]` it slides the other way.

**New tokens:** `success-contrast`, `warning`, `warning-contrast`, `info`, `info-contrast`, and for each of
primary/success/warning/danger/info a `-subtle` (soft background) and a `-text` (readable text on that
background) colour, with dark-theme values. This is the "solid vs subtle" colour scheme of Chakra and Radix.

**Check:**

```powershell
pnpm exec prettier --write "packages/*/src/**"
pnpm turbo run build test lint check-types
```

Result: 16 of 16 tasks successful (Storybook builds are checked once at the end of the batch, Step 32).

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Switch component (core, tokens, React, Angular)"
```

---

## Step 25. Radio and RadioGroup

**What:** `@nexa-ui/core` `src/radio/radio.ts`, `@nexa-ui/tokens` `src/components/radio.css`, React
`src/radio/radio.tsx` (`RadioGroup`, `Radio`), Angular `src/lib/radio/radio.ts` (`nexa-radio-group`, `nexa-radio`,
`NEXA_RADIO` imports both), each with tests and stories.

Features: variants `solid | outline`, sizes `sm | md | lg`, `orientation` vertical or horizontal, label after or
before, a group label, a `description` per option (Chakra/Mantine style), helper and error text, required marker,
disabled (whole group or one option), readonly, invalid.

**Why native radios:** radios that share a `name` already follow the APG radio group pattern
(https://www.w3.org/WAI/ARIA/apg/patterns/radio/) in every browser: Tab goes to the checked radio (or the first
one), arrow keys move _and_ select, disabled radios are skipped, and the form submits the value. Radix rebuilds
this with buttons and roving tabindex; we get it for free and keep real form submission.

**How it is wired:**

- The group's root has `role="radiogroup"`, `aria-labelledby` pointing at its label, and `aria-required`,
  `aria-invalid`, `aria-disabled`, `aria-readonly` as needed (all allowed on a radiogroup).
- The group owns the selected value and a shared `name` (generated from the group's id when you don't give one).
  Each radio asks the core for its attributes with `getRadioInputAttributes(groupOptions, item, ids)`.
- Read-only: native radios have no `readonly`, so the click is cancelled, and `shouldBlockRadioKey()` cancels
  arrow keys and Space on the group (the browser would otherwise move the selection).
- React: the group passes `options`, `name`, `value` and `select` to its radios through a context.
  Angular: `nexa-radio` injects the parent `NexaRadioGroup` (Angular's dependency injection walks up the element
  tree), and only the group implements ControlValueAccessor. `(focusout)` on the group marks the control touched.

**Check:**

```powershell
pnpm exec prettier --write "packages/*/src/**"
pnpm turbo run build test lint check-types
```

Result: 16 of 16 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Radio and RadioGroup components (core, tokens, React, Angular)"
```

---

## Step 26. Textarea

**What:** `@nexa-ui/core` `src/textarea/textarea.ts`, `@nexa-ui/tokens` `src/components/textarea.css`, React
`src/textarea/textarea.tsx`, Angular `src/lib/textarea/textarea.ts`, each with tests and stories.

Features: variants `outline | filled | underline` and sizes `sm | md | lg` (the same as Input, so forms look
consistent), label, helper and error text, character counter (`maxLength` + `showCount`), `rows`, the drag handle
(`resize`: `none | vertical | horizontal | both`), **auto-resize** between `rows` and `maxRows` (MUI's
TextareaAutosize, Chakra's autoresize), disabled, readonly, required, invalid, full width.

**How auto-resize works:**

1. After every change of the text, set the textarea's height to `auto`. Its `scrollHeight` is then the height
   the text needs (plus padding), also after deleting lines.
2. Clamp that between `rows × line-height` and `maxRows × line-height`, add padding and border back (the CSS uses
   `box-sizing: border-box`, so `height` includes them), and set it as an inline `height`.
3. Once the text is taller than `maxRows`, switch `overflow-y` to `auto` so a scrollbar appears.

Step 2 is pure arithmetic, `getTextareaAutoHeight()`, unit tested with plain numbers. Steps 1 and 3 are in
`autoResizeTextarea(el, getComputedStyle(el), minRows, maxRows)`, which also lives in the core: it touches only
`el.scrollHeight` and `el.style`, described as small interfaces (`AutoResizeTarget`, `AutoResizeStyle`), the same
structural-typing trick as the focus helpers in Step 19. A real `<textarea>` and its computed style fit them.

- React calls it in `useLayoutEffect` (runs before the browser paints, so you never see the old height).
- Angular calls it in `afterRenderEffect()` (runs after Angular has written the new value into the DOM, and again
  whenever a signal it read changes).
- While auto-resizing the drag handle is turned off (`--resize-none`), because the two would fight.

**Check:**

```powershell
pnpm exec prettier --write "packages/*/src/**"
pnpm turbo run build test lint check-types
```

Result: 16 of 16 tasks successful.

**Commit:**

```powershell
git add -A ':!.vscode'
git commit -m "Add Textarea component (core, tokens, React, Angular)"
```

---

## Step 27. Badge

**What:** `@nexa-ui/core` `src/badge/badge.ts`, `@nexa-ui/tokens` `src/components/badge.css`, React
`src/badge/badge.tsx` (`Badge`, `BadgeAnchor`), Angular `src/lib/badge/badge.ts` (`span[nexaBadge]`,
`nexa-badge-anchor`), each with tests and stories.

The big kits mean two different things by "badge", so there are two pieces:

- **Badge**, a small status label (Chakra's Badge): variants `solid | subtle | outline`, colours
  `neutral | primary | success | warning | danger | info`, sizes `sm | md | lg`, `pill` for round ends.
- **BadgeAnchor**, a count or dot on a corner of something else (MUI's Badge, Mantine's Indicator): `content`
  (a number or short text), `max` (120 → "99+"), hidden at 0 unless `showZero`, `dot`, `invisible` (scales away
  with an animation), `placement` on any of the four corners, `overlap="circular"` for round content such as
  avatars (pulls the badge 14% inwards onto the circle's edge, the value MUI uses), and a screen-reader `label`.

**Accessibility:** a bare "4" on an icon means nothing to a screen reader. With `label="4 unread messages"` the
visible number gets `aria-hidden` and the label is rendered in a visually hidden span (the `sr-only` trick:
1×1px, clipped). A dot without a label is decorative and hidden. Without a label the number is read as shown.

**How it is wired:**

- `getBadgeText(value, max, showZero)` moved from Tabs into the badge module; `getTabBadgeText` now calls it, so tab
  badges and BadgeAnchor cap numbers the same way.
- `getBadgeIndicator(options, content)` returns `{ text, visible, className }` for the floating badge, so the
  wrappers only render it.
- CSS: each colour sets four private variables (`--_solid-bg`, `--_solid-fg`, `--_subtle-bg`, `--_subtle-fg`)
  from the status tokens added in Step 24, and each variant uses the two it needs. The floating badge is
  `position: absolute` on a corner and shifted half its size outwards with
  `transform: translate(...) scale(var(--_scale))`; `invisible` sets `--_scale: 0`, which animates. Under
  `[dir="rtl"]` the horizontal shift flips.
- Angular merges `[class]` host bindings as a set, so the spec compares class lists without order.

**Check:** `pnpm turbo run build test lint check-types` → 16 of 16 tasks successful.

```powershell
git add -A ':!.vscode'
git commit -m "Add Badge and BadgeAnchor components (core, tokens, React, Angular)"
```

---

## Step 28. Alert

**What:** `@nexa-ui/core` `src/alert/alert.ts`, `@nexa-ui/tokens` `src/components/alert.css`, React
`src/alert/alert.tsx` (`Alert`, `AlertIcon`), Angular `src/lib/alert/alert.ts` (`nexa-alert` with the
`nexaAlertIcon` and `nexaAlertAction` slots; `NEXA_ALERT` imports all three), each with tests and stories.

Features: statuses `info | success | warning | danger | neutral`, variants `subtle | solid | outline | accent`
(accent is Chakra's "left-accent": a thick coloured bar at the start), title, status icon (replace it, or turn it
off), an actions area for buttons such as "Undo" or "Retry", and a close button. Visibility is controlled
(`open` + `onOpenChange` / `[(open)]`) or uncontrolled.

**Accessibility, the part worth understanding:** an alert is a _live region_. Screen readers announce text that
appears inside one without the user moving focus there. `role="alert"` is assertive (interrupts whatever is being
read), `role="status"` is polite (waits for a pause). The core picks `alert` for danger and warning and `status`
for the rest (`getDefaultAlertRole`), and `role: "none"` turns it off for static alerts that are simply part of
the page. Live regions announce changes, not what was there on page load, so show the alert (`{shown && <Alert>}`,
`@if (shown)`) when the event happens. The `AnnouncedOnSave` story does that.

**How it is wired:**

- The icons are SVG path strings in the core (`ALERT_ICON_PATHS`, `ALERT_CLOSE_ICON_PATH`). Strings are not DOM,
  so they are allowed there, and both frameworks draw identical icons without an icon library.
- CSS: each status sets `--_accent`, `--_solid-fg`, `--_subtle-bg`, `--_subtle-fg` from the status tokens; each
  variant chooses background, text, border and icon colour from them. `.nexa-alert[hidden] { display: none }` is
  needed because the component's own `display: flex` would otherwise beat the browser's `[hidden]` rule.
- Angular: the title input is `alertTitle`, not `title`. A static `title="…"` would also be copied onto the
  `<nexa-alert>` element and show a browser tooltip, the same reason Dialog uses `dialogRole`. A custom icon is
  detected with `contentChild(NexaAlertIcon)`, and then the default icon is not drawn.

**Check:** `pnpm turbo run build test lint check-types` → 16 of 16 tasks successful.

```powershell
git add -A ':!.vscode'
git commit -m "Add Alert component (core, tokens, React, Angular)"
```

---

## Step 29. Avatar and AvatarGroup

**What:** `@nexa-ui/core` `src/avatar/avatar.ts`, `@nexa-ui/tokens` `src/components/avatar.css`, React
`src/avatar/avatar.tsx` (`Avatar`, `AvatarGroup`), Angular `src/lib/avatar/avatar.ts` (`nexa-avatar`,
`nexa-avatar-group`, `[nexaAvatarFallback]`; `NEXA_AVATAR` imports all three), each with tests and stories.

Features: an image (`src`) with fallbacks (initials from the `name`, then a person icon, or your own content),
sizes `xs | sm | md | lg | xl`, `circle | square`, colour `auto` (each name always gets the same colour) or a fixed
one, presence `status` (`online | away | busy | offline`), and AvatarGroup: overlapping avatars with `spacing`, a
shared `size`/`shape`, and `max` with a "+N" avatar for the rest.

**How it is wired:**

- Image loading is a tiny state machine: `none` (no src) → `loading` → `loaded` or `error`.
  `getAvatarView(name, state)` says what to show. While loading, the `<img>` is in the DOM but `hidden` (hidden
  images still download), and the initials show; on `load` the image replaces them, on `error` the `<img>` is
  removed. A new `src` starts over at `loading`: React keeps `{ src, state }` together in state and treats a
  state that belongs to an older src as `loading`; Angular uses `linkedSignal(() => initialState(src()))`, a
  writable signal that resets itself whenever `src` changes.
- `getAvatarInitials()` takes the first letter of the first and last word and uses `Array.from` so letters
  outside basic Latin ("É") are not cut in half. `getAvatarColor()` hashes the name (`hash * 31 + char`, the
  Java `String.hashCode` recipe) into the palette, so the colour is random-looking but stable.
- Accessibility: the root is one `role="img"` named after the person, plus the status ("Ada Lovelace, online").
  The `<img>` inside has `alt=""` so the name is not read twice. Without a name the avatar is decorative
  (`aria-hidden`).
- `getAvatarGroupLayout(count, max)`: like MUI, `max` includes the "+N" avatar (6 people, max 4 → 3 avatars + "+3").
  React slices its children with `Children.toArray`. Angular can't remove projected content, so the group finds
  its avatars with `contentChildren` and each avatar hides itself (`[hidden]`) when the group says it is past
  `max`. `forwardRef` is needed because the group class is declared before the avatar class it looks for.

**Check:** `pnpm turbo run build test lint check-types` → 16 of 16 tasks successful.

```powershell
git add -A ':!.vscode'
git commit -m "Add Avatar and AvatarGroup components (core, tokens, React, Angular)"
```

---

## Step 30. Spinner and Progress (linear and circular)

**What:** `@nexa-ui/core` `src/spinner/spinner.ts` and `src/progress/progress.ts`, `@nexa-ui/tokens`
`src/components/spinner.css` and `src/components/progress.css`, React `src/spinner/spinner.tsx` (`Spinner`) and
`src/progress/progress.tsx` (`Progress`, `CircularProgress`), Angular `src/lib/spinner/spinner.ts`
(`nexa-spinner`) and `src/lib/progress/progress.ts` (`nexa-progress`, `nexa-circular-progress`), each with tests and
stories.

**Which one to use:** a Spinner says "busy, no idea for how long". A Progress says "this far along" (determinate)
or, without a value, "working on it" (indeterminate), as a bar or a ring.

Features:

- Spinner: sizes `xs`–`xl`, colours (including `current` = the text colour around it, for use inside buttons),
  `thickness` and `speed`. With a `label` (default "Loading") it is `role="status"`, a polite live region with
  visually hidden text; `label={null}` / `[label]="null"` makes it decorative.
- Progress (linear): `value`, `min`, `max`, sizes (bar thickness), six colours, a visible `label` and value,
  `formatValue` for text such as "3 of 12 files", `striped`, `animated` stripes, and `buffer` (MUI's second,
  lighter bar, e.g. how much of a video has downloaded).
- CircularProgress: the same values and colours as a ring, with the value in the middle.

**How it is wired:**

- ARIA: `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext` ("25%",
  or your formatted text). Indeterminate bars leave out `aria-valuenow` (that is how screen readers tell) and set
  `aria-busy`. The visible "25%" is `aria-hidden` because `aria-valuetext` already says it.
- The linear bar is full width and slid left by the missing part, `transform: translateX(-75%)` for 25%
  (`getLinearProgressTransform`). Transforms animate smoothly; `width` would make the browser re-layout on every
  frame. Indeterminate: a 40%-wide bar slides across with a keyframe animation.
- The ring is an SVG circle with `stroke-dasharray` = its circumference (one dash as long as the ring) and
  `stroke-dashoffset` = the missing part. `getCircularProgressGeometry()` and `getCircularProgressDashOffset()` do
  the maths (2πr); the SVG is rotated -90° so it starts at 12 o'clock. Indeterminate: the ring turns while the dash
  grows and shrinks (the Material look).
- Angular: both progress components share their inputs through an abstract base class marked `@Directive()`
  (without it Angular doesn't see inputs declared in a base class).
- `prefers-reduced-motion` slows the animations down instead of stopping them: a frozen spinner looks like a hang.

**A TypeScript snag:** a Storybook `decorators: [(Story) => …]` entry in `meta` made `tsc` fail with TS2883
("the inferred type of 'meta' cannot be named…"), because the inferred type pointed into Storybook's internal
files. The story now uses `parameters: { layout: "padded" }` instead of a width decorator.

**Check:** `pnpm turbo run build test lint check-types` → 16 of 16 tasks successful. (One run had an existing
Dialog test time out at 5 s while all packages tested in parallel; it passed on the re-run, nothing changed in it.)

```powershell
git add -A ':!.vscode'
git commit -m "Add Spinner and Progress components (core, tokens, React, Angular)"
```

## Step 31. Skeleton

**What:** a grey placeholder in the shape of content that is still loading, so the page doesn't jump when the data
arrives. Core in `packages/core/src/skeleton/`, styles in `packages/tokens/src/components/skeleton.css`, React
`Skeleton` and Angular `nexa-skeleton`.

Features (MUI, Chakra and PrimeNG together):

- Shapes: `text` (default), `circular`, `rectangular`, `rounded`.
- Animations: `pulse` (default), `wave` (a highlight sweeps across) and `none`.
- `width` and `height`: numbers are pixels, strings are CSS sizes. A circle given only one side stays round.
- `lines`: a paragraph of text lines with a shorter last line (`lastLineWidth`, default 60%), like real text ends.
- Wrapping real content: the skeleton takes the content's size and hides it (MUI's "infer dimensions from children").
- `loading` (default true): set it false once the data is there and the content shows (Chakra's `isLoaded`).

**How it is wired:**

- Skeletons are `aria-hidden`: a screen reader hearing "blank, blank, blank" learns nothing. Put
  `aria-busy="true"` on the region that is loading instead.
- The background is `color-mix()` of the text colour at 11%, so one rule works on light and dark themes.
- Text lines are as tall as a line of the surrounding font, squeezed to 60% with `transform: scale(1, 0.6)`,
  which leaves gaps between lines like real text (MUI's trick). An empty line gets a no-break space so it has height.
- Wrapped content gets `visibility: hidden`, which keeps its size but doesn't paint it. React knows it has children
  and adds `nexa-skeleton--has-children`. Angular can't see projected content without extra work, so the CSS also
  matches `.nexa-skeleton:has(> *)` (wrap plain text in an element).
- Angular, once loaded: the `<nexa-skeleton>` element gets `display: contents`, so it disappears from the layout and
  the content sits as if it were never wrapped. React simply renders the children.
- Template attributes are strings in Angular, so `width="40"` is read as 40px to match React's `width={40}`.
- `prefers-reduced-motion` turns the animations off (a still grey block is fine here, unlike a spinner).

**Check:** `pnpm turbo run build test lint check-types` → 16 of 16 tasks successful.

```powershell
git add -A ':!.vscode'
git commit -m "Add Skeleton component (core, tokens, React, Angular)"
```

## Step 32. README table for batch A, and a full check

**What:** the Components table in `README.md` now lists the nine components added in Steps 23–31 (Switch, Radio,
Textarea, Badge, Alert, Avatar, Spinner, Progress, Skeleton) with their React and Angular names and main features.

**Why:** the README is the first place to look for "what's in the kit and what is it called in my framework".

**Check:** the whole pipeline including both Storybook builds, so every new story compiles:

```powershell
pnpm exec prettier --write README.md
pnpm turbo run build test lint check-types build-storybook
```

→ 18 of 18 tasks successful.

### Not built yet in batch A (ideas for later)

A switch with text inside the track, radio "cards" (a whole card as the option), a rich-text or mention textarea,
alert banners that stack as toasts (that is a separate Toast component), avatar image `srcset` helpers, a progress
bar with several segments, and skeleton presets for common layouts (card, list row, table).

```powershell
git add -A ':!.vscode'
git commit -m "Document batch A components in the README"
```

---

## Step 33. Dialog: close a nested stack at once (`closeAll`)

**What:** a button in a nested dialog can now close the dialogs behind it too. Typical case: an "Edit profile"
dialog whose Cancel opens "Discard changes?". "Keep editing" closes only the confirmation; "Discard" should
close both. Closing only the top dialog stays the default (that is what Escape, the × and a plain close button
do, as in every major kit); closing the stack is opt-in.

- React: `<DialogClose closeAll>Discard</DialogClose>`, or from code `const dialog = useDialog(); dialog.closeAll();`
  (`useDialog()` also gives `open` and `close()`). Each `<Dialog>` reads the context of the dialog it is
  nested in (React context passes through portals) and its `closeAll` closes itself, then calls the parent's.
  Every level's `onOpenChange(false)` fires, so controlled dialogs stay in sync.
- Angular: `<button nexaButton nexaDialogClose="discard" closeAll>`, or `dialog.closeAll(result)`. Each
  `<nexa-dialog>` finds the one it is declared in with `inject(NexaDialog, { skipSelf: true, optional: true })`;
  every level emits `(closed)` with the result.

**A bug this uncovered, and the fix:** each dialog gives focus back to whatever opened it when it closes. When
both close in one update, the inner dialog may focus _its_ trigger, which sits inside the outer dialog that is
being removed in the same update, so focus ended up on `<body>`. Now focus is restored at once as before, and
again in a microtask (code that runs right after the current update finishes) if it was lost: the outer
dialog's trigger is still in the page, so it gets focus. A test checks that focus lands on the first trigger.

The Nested story (both Storybooks) now shows this "Discard changes?" flow.

**Check:** `pnpm turbo run build test lint check-types build-storybook` → 18 of 18 tasks successful.

```powershell
git add packages/react/src/dialog packages/react/src/index.ts packages/angular/src/lib/dialog .changeset/dialog-close-all.md docs/BUILD_LOG.md
git commit -m "Dialog: add closeAll for nested dialogs"
```

## Step 34. Fix: Storybook showed an old build of core

**Symptom:** a story failed with "does not provide an export named 'getSwitchClassName'". Storybook was loading
`packages/core/dist/index.js` from before the new components were added. `pnpm storybook:*` builds the
dependencies when it starts (`dependsOn: ["^build"]` in `turbo.json`), but a Storybook that is already running
keeps whatever `dist/` it had, and a rebuild that lands while it runs (tsdown empties `dist/` first) can leave it
holding a half-written or old copy.

**Fix:** Storybook no longer reads core's build at all.

- `.storybook/main.ts` (React and Angular) adds a Vite alias in `viteFinal`: the import `@nexa-ui/core` points at
  `packages/core/src/index.ts`. Storybook now always shows the core code on disk, and edits to core reload live.
  Apps that install the package still get `dist/`, so this only changes Storybook.
- `.storybook/preview.ts` loads each component stylesheet from `packages/tokens/src/components/*.css` with
  `import.meta.glob(…, { eager: true })` (same files, same alphabetical order as the bundled `nexa-ui.css`), so CSS
  edits and new component stylesheets show up live too. Only `tokens.css` still comes from `dist/`, because it is
  generated from `tokens.ts`; after changing a token value, restart Storybook.
- `/// <reference types="vite/client" />` at the top of `preview.ts` tells TypeScript about `import.meta.glob`.

**Second error, Angular only:** after the alias, the Angular Storybook failed with
"SyntaxError: Unexpected identifier 'FocusCandidate'". That is TypeScript (`type FocusCandidate`) arriving in the
browser untranspiled. Analog's Angular Vite plugin compiles only the files in its TypeScript program, and core's
source wasn't in it. Fix: `packages/angular/.storybook/tsconfig.json` now includes `../../core/src/**/*.ts`
(tests excluded). Changing a tsconfig needs a Storybook restart.

**Third error, Angular Tabs stories:** "Cannot access 'NexaTab' before initialization". `NexaTabs` queries its tabs
with `contentChildren(NexaTab)`, but `NexaTab` is declared further down the same file. Storybook's dev compile reads
that reference while the file is still loading, before the class exists. Fix: `contentChildren(forwardRef(() =>
NexaTab), …)` in `packages/angular/src/lib/tabs/tabs.ts`, the same pattern `NexaAvatarGroup` already uses.
`forwardRef` wraps the reference in a function, so it is only read when it is needed.

**Check:** opened one story from every stories file in both Storybooks (and every Tabs story) in a browser and
looked for Storybook's error screen, then:

```powershell
pnpm turbo run build test lint check-types build-storybook
```

```powershell
git add packages/react/.storybook packages/angular/.storybook docs/BUILD_LOG.md
git commit -m "Storybook: read core and component CSS from source"
```

## Step 35. Password input: show/hide toggle, requirements checklist, strength meter

**What:** a password field in both frameworks, built on the Input, like PrimeNG's Password and MUI's password field.

- **Show/hide toggle** in the Input's suffix slot. It is a toggle button (`aria-pressed`, fixed name "Show
  password", `aria-controls` = the input), which is what the APG suggests for on/off buttons. `mousedown` is
  prevented so focus and the caret stay in the field while you click it (MUI does the same).
- **Requirements checklist** (optional): `rules` = `true` for the defaults (8+ characters, lowercase, uppercase,
  number, symbol) or your own array. Each rule ticks green as you type. The list is linked to the input with
  `aria-describedby`, so a screen reader reads the requirements when the field gets focus, and each item ends with a
  hidden ": met" / ": not met".
- **Live announcement:** a visually hidden `aria-live="polite"` region holds only "3 of 5 requirements met". Its text
  changes only when the count changes, so screen readers speak at those moments and not on every key press.
- **Strength meter** (optional, `showStrength`): 4 segments with `role="meter"` (`aria-valuenow` 0–4,
  `aria-valuetext` "Good"), red/orange/blue/green. The score is a simple, explainable estimate (share of rules met,
  plus a bonus for length). It is a hint for users, not a security check; for real checks use a library such as
  zxcvbn and the server.
- Browser hints: `autocomplete="new-password"` when there are rules (password managers then offer to generate
  one), `current-password` otherwise; `spellcheck="false"` so the spell checker never gets the visible password.

**How:**

- Core `packages/core/src/input/password.ts`: `passwordRules.minLength(n) / lowercase() / uppercase() / number() /
symbol() / custom(id, label, test)`, `getDefaultPasswordRules`, `evaluatePasswordRules`, `arePasswordRulesMet`,
  `getPasswordRulesSummary`, `getPasswordStrength`, plus attribute helpers for the toggle and the meter. Letters use
  Unicode classes (`\p{Lu}`, `\p{Ll}`), so "É" counts as an uppercase letter.
- CSS `packages/tokens/src/components/password.css` (toggle, meter segments by `data-level`, checklist,
  `.nexa-password__sr-only`).
- React `PasswordInput` (`packages/react/src/input/password-input.tsx`) wraps `<Input>`; value and visibility are both
  controlled or uncontrolled (`visible` / `defaultVisible` / `onVisibleChange`).
- Angular `<nexa-password-input>` (`packages/angular/src/lib/input/password-input.ts`) wraps `<nexa-input>`, is a
  ControlValueAccessor like it, and supports `[(value)]` and `[(visible)]`. `passwordRulesValidator(rules)` gives
  reactive forms an error `{ passwordRules: { unmet: [...] } }` built from the same rules. `<nexa-input>` gained
  `ariaDescribedBy`, `spellcheck` and `autocapitalize` inputs for this.
- Stories: Basic, WithRequirements, WithStrengthMeter, RequirementsAndStrength, CustomRules, Disabled, and a form
  (React: controlled with `arePasswordRulesMet`; Angular: reactive form with the validator).

**Check:**

```powershell
pnpm exec prettier --write "packages/*/src/**"
```

```powershell
pnpm turbo run build test lint check-types build-storybook
```

Then in both Storybooks: typed in the field, watched the list and meter update, checked the toggle keeps focus in the
input.

```powershell
git add packages/core/src packages/tokens/src/components/password.css packages/react/src packages/angular/src .changeset/password-input.md docs/BUILD_LOG.md
git commit -m "Input: add password field with toggle, requirements checklist and strength meter"
```

---

## Step 36. Shared foundation for popups (Floating UI, layers, hover, swipe)

Tooltip, Popover, Menu, Drawer and Toast need the same few hard things: staying next to a trigger, closing in the
right order, opening on hover, being swiped away. They are written once in core, and both frameworks call them.

**What Floating UI is:** a small library that calculates where a popup should go. You give it two elements (the
trigger and the popup) and it returns `x` and `y`. Its "middleware" are steps that adjust the answer: `offset` leaves
a gap, `flip` uses the other side when there is no room, `shift` slides the popup to stay on screen, `size` tells how
much space is free, `arrow` keeps the arrow on the trigger. Its `autoUpdate` runs this again on scroll and resize.
It has no styles and no components; Radix, Mantine and many others use it too.

**Install it**, in core only:

```powershell
pnpm --filter @nexa-ui/core add "@floating-ui/dom@^1.8.1"
```

`--filter @nexa-ui/core` means "run this in that package". `add` writes the dependency into
`packages/core/package.json` and pins the exact version in `pnpm-lock.yaml`. `@floating-ui/dom` is the version for
plain browser code, so React and Angular can share it (there are framework versions, but then the logic would be
written twice).

**New core files (`packages/core/src/utils/`):**

- `floating.ts`: `positionFloating({ reference, floating, arrow, options })` starts positioning and returns a function
  that stops it. It is the only file that imports Floating UI, so it can be replaced in one place. It writes `left` and
  `top` straight to the element, so moving a popup never re-renders a component. It also sets `data-placement` (the
  side really used, for the arrow and animation in CSS) and `--nexa-available-height`, `--nexa-anchor-width`.
- `layer.ts`: one list of everything that is open, in opening order. Escape closes only the top one. A press outside
  closes a layer, unless it lands in a layer above it. That is why a menu inside a popover inside a dialog works.
- `hover-intent.ts`: the timers for opening and closing on hover, long press on touch, and "the next tooltip opens at
  once while you move along a toolbar".
- `swipe.ts`: follow a finger and decide on release: far enough (40% of the size) or fast enough closes.
- `focus.ts` gained `getTabbables`, `focusAfterTabOut` and `shouldRestoreFocus`; `timer.ts` and `events.ts` are tiny
  helpers.

**How can core touch elements if it has no DOM types?** The functions accept small interfaces that describe only what
they use, e.g. "something with `style.setProperty` and `setAttribute`". A real element fits (TypeScript compares
shapes, not names: "structural typing"), and a plain object fits in a test. Core still never reaches for `document` or
`window` itself; the wrapper passes the elements in.

**Shared pieces in the wrappers:**

- React (`packages/react/src/utils/`): `Slot` gives its props, handlers and ref to its only child (this is what makes
  `asChild` work), `useFloating` calls `positionFloating` while something is open, `useLatest` lets an event listener
  that is added once read the newest props.
- Angular (`packages/angular/src/lib/utils/`): `NexaFloatingInputs` is a base class with the `placement`, `offset`,
  `flip`… inputs, so Popover and Menu don't repeat them.

**Dialog changes that came with this:**

- It uses the shared layer list, so Escape in a popover inside a dialog closes only the popover, and the focus trap
  waits while something is open above the dialog.
- Its panel (React `DialogPanel`) and its behaviour (Angular `NexaDialogBase`) are now separate pieces, which Drawer
  reuses. Dialog's own API did not change.

**Tokens:** `shadow.md` for floating panels, and `z.toast` (1100) and `z.tooltip` (1200). Dialogs, drawers, popovers and
menus share `z.overlay` (1000): they are all children of `<body>`, so the one opened last is on top. Restart a running
Storybook after a token change.

```powershell
git add packages/core packages/tokens/src/tokens.ts packages/react/src/utils packages/react/src/dialog packages/angular/src/lib/utils packages/angular/src/lib/dialog pnpm-lock.yaml docs/BUILD_LOG.md
git commit -m "Add shared popup foundation: Floating UI positioning, layers, hover and swipe"
```

(This and the next five steps were built together and committed one by one. If you build them in order, only the files
of that step exist yet, so `git add packages/core` is enough.)

## Step 37. Tooltip

**What:** a short hint on hover, keyboard focus or long press.

- React: `<Tooltip content="Saves your work"><Button>Save</Button></Tooltip>`
- Angular: `<button nexaButton nexaTooltip="Saves your work">Save</button>`

**Features:** 12 placements with flip and shift, inverse/surface look, 2 sizes, arrow, open and close delays, rich
content (React nodes, or an Angular `<ng-template>`), controlled open state, disabled.

**How and why:**

- It is linked with `aria-describedby`, so a screen reader reads the button's name first and then the hint. For an
  icon-only button use `relationship="label"` (Angular `tooltipRelationship="label"`): then the tooltip _is_ the name.
- WCAG 1.4.13 has three rules for hover content, and all are covered: Escape hides it, the mouse can move onto it, and
  it stays until you leave.
- Hover waits 500 ms so that crossing a toolbar doesn't flash every tooltip. Keyboard focus opens it at once.
- A disabled button sends no mouse events. Put the tooltip on a focusable `<span>` around it (see the OnDisabledButton
  story).
- A tooltip is not for things people click. That is a Popover.

**Files:** `packages/core/src/tooltip/`, `packages/tokens/src/components/tooltip.css` (also the shared arrow),
`packages/react/src/tooltip/`, `packages/angular/src/lib/tooltip/`.

```powershell
git add packages/core/src packages/tokens/src/components/tooltip.css packages/react/src packages/angular/src .changeset/add-tooltip.md docs/BUILD_LOG.md
git commit -m "Add Tooltip component (core, tokens, React, Angular)"
```

## Step 38. Popover

**What:** a small panel next to its trigger with content you can use: filters, a short form, a preview card.

- React: `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`,
  `PopoverBody`, `PopoverClose`, `usePopover`.
- Angular: `<button [nexaPopoverTrigger]="pop">` and `<nexa-popover #pop>` with `nexaPopoverTitle`,
  `nexaPopoverDescription`, `nexaPopoverBody`, `nexaPopoverClose`; `[(open)]` for two-way binding.

**Features:** 12 placements, 4 sizes, arrow, × button, as wide as the trigger, another element as the anchor, modal
(Tab stays inside), `triggerMode="hover"` for preview cards, controlled open state.

**How and why:**

- `role="dialog"`, named by its title, or by the trigger when there is no title.
- The panel is moved to `<body>`, so a parent with `overflow: hidden` can't cut it off. The keyboard then needs help:
  pressing Tab at the end of the panel would leave the page, so `handlePopoverTab` in core sends focus to whatever
  comes after the trigger, as if the panel were right there.
- Focus moves in on open and back to the trigger on close, except in hover mode, where it stays where it was.

**A bug found in the browser:** the hover card closed when the mouse left and opened again straight away. Closing gave
focus to the link, and keyboard focus opens a hover card. The unit test had missed it because it never checked where
focus went. Now a hover card only gives focus back if focus had been moved inside it, and does so through
`intent.withoutFocus(…)`, which ignores that one focus event. Tests for both cases were added.

**Files:** `packages/core/src/popover/`, `packages/tokens/src/components/popover.css`, `packages/react/src/popover/`,
`packages/angular/src/lib/popover/`.

```powershell
git add packages/core/src packages/tokens/src/components/popover.css packages/react/src packages/angular/src .changeset/add-popover.md docs/BUILD_LOG.md
git commit -m "Add Popover component (core, tokens, React, Angular)"
```

## Step 39. Menu

**What:** a list of actions that opens from a button, or on right-click.

- React: `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`,
  `MenuGroup`, `MenuSeparator`, `MenuSub`, `MenuSubTrigger`, `MenuSubContent`, `ContextMenuTrigger`.
- Angular: `<button [nexaMenuTrigger]="menu">` and `<nexa-menu #menu>` with `button[nexaMenuItem]`,
  `button[nexaMenuCheckboxItem]`, `[nexaMenuRadioGroup]` + `button[nexaMenuRadioItem]`, `nexa-menu-group`,
  `nexa-menu-separator`, `nexaMenuIcon`, `[nexaContextMenuTrigger]`. A trigger inside a menu makes a submenu.

**Features:** icons, shortcut hints, danger and disabled items, links, groups with labels, checkbox and radio items,
submenus to any depth, context menu, 2 sizes, long lists scroll.

**How and why:**

- `attachMenu` in core adds all keyboard and mouse behaviour to the menu element, so React and Angular act the same:
  Up/Down (wraps), Home/End, typing jumps to the item that starts with those letters ("typeahead"), Right/Left open and
  close a submenu, Escape closes one level, Tab closes everything.
- The item under the mouse gets real focus. Mouse and keyboard then share one highlight.
- **Safe triangle:** to reach a submenu you move diagonally, across other items, which would normally close it. Core
  draws an imaginary triangle from the point where you left the item to the submenu's edge. While the pointer is inside
  it, the submenu stays open.
- `MenuItem` closes the menu after a click; checkbox and radio items keep it open (`closeOnSelect` changes both).
- For picking a form value use a select, not a menu: screen readers announce them differently.

**Files:** `packages/core/src/menu/`, `packages/tokens/src/components/menu.css`, `packages/react/src/menu/`,
`packages/angular/src/lib/menu/`.

```powershell
git add packages/core/src packages/tokens/src/components/menu.css packages/react/src packages/angular/src .changeset/add-menu.md docs/BUILD_LOG.md
git commit -m "Add Menu component (core, tokens, React, Angular)"
```

## Step 40. Drawer

**What:** a dialog attached to an edge of the screen (also called a sheet).

- React: `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter`,
  `DrawerClose`, `useDrawer`.
- Angular: `<button [nexaDrawerTrigger]="drawer">` and `<nexa-drawer #drawer>` with `nexaDrawerTitle`, `nexaDrawerBody`,
  `nexaDrawerFooter`, `nexaDrawerClose`.

**Features:** start/end/left/right/top/bottom, 6 sizes including full screen, modal or not, slides in and out, swipe to
close, drag handle for bottom sheets.

**How and why:**

- It is the Dialog with other CSS, so the focus trap, scroll lock, Escape and `closeAll` are the same code.
- `start` and `end` follow the reading direction (they swap in right-to-left pages); `left` and `right` never do.
- **Exit animation:** normally a closed component disappears at once, so there is nothing left to animate. React keeps
  the panel mounted with a "closing" class until the CSS animation ends. Angular does this itself with
  `animate.leave="…class…"`. While it slides out the panel is `inert` (can't be clicked or focused).
- **A bug fixed on the way (React):** after closing, focus was not on the trigger. React puts focus back where it was
  before the update, which was inside the panel that is sliding out. Focus is now restored once more after the update.
- In a bottom sheet only the handle starts a swipe, because dragging the content should scroll it.

**Files:** `packages/core/src/drawer/`, `packages/tokens/src/components/drawer.css`, `packages/react/src/drawer/`,
`packages/angular/src/lib/drawer/`.

```powershell
git add packages/core/src packages/tokens/src/components/drawer.css packages/react/src packages/angular/src .changeset/add-drawer.md docs/BUILD_LOG.md
git commit -m "Add Drawer component (core, tokens, React, Angular)"
```

## Step 41. Toast

**What:** short messages in a corner that leave by themselves. You show them from code:

- React: put `<Toaster />` once in the app, then `toast.success("Saved")` from anywhere.
- Angular: put `<nexa-toaster />` once in the app, then `inject(NexaToast).success("Saved")`.

**Features:** info/success/warning/error/loading, surface/subtle/solid, 6 placements, title and description, action
button, time-left bar, `promise()` (loading, then success or error), update and dismiss by id, persistent toasts, at
most 4 at a time by default (the rest wait), swipe to dismiss.

**How and why:**

- The list lives in a small store in core, `createToaster()`: an object with functions that change the list and a
  `subscribe` to hear about changes. React reads it with `useSyncExternalStore`, the hook made for outside state;
  Angular copies it into a signal. That is why a toast can be shown from a plain function outside any component.
- The timer stops while the mouse or focus is on the toasts and while the browser tab is hidden, so nobody misses one.
- The region is `aria-live="polite"`: a screen reader reads new toasts when it is done speaking. Errors use
  `role="alert"`, which interrupts. F8 moves focus to the toasts for keyboard users.
- Toasts belong to no layer (`data-nexa-layer-exempt`): clicking one doesn't close an open dialog or menu.

**Files:** `packages/core/src/toast/`, `packages/tokens/src/components/toast.css`, `packages/react/src/toast/`,
`packages/angular/src/lib/toast/`.

```powershell
git add packages/core/src packages/tokens/src/components/toast.css packages/react/src packages/angular/src .changeset/add-toast.md docs/BUILD_LOG.md
git commit -m "Add Toast component (core, tokens, React, Angular)"
```

## Step 42. README rows, and a full check in real browsers

**What:** the Components table in `README.md` lists the five new components, and the descriptions of core now mention
that it can position and wire up elements it is given.

**Check 1, the pipeline:**

```powershell
pnpm turbo run build test lint check-types build-storybook
```

→ 18 of 18 tasks successful.

**Check 2, a real browser.** Unit tests run in jsdom, a pretend browser without layout: every element is 0×0 at
position 0,0. So jsdom can't tell whether a popup is in the right place, whether an animation runs, or where focus
really goes. All 81 new stories were opened in both Storybooks with a small throwaway Playwright script (Playwright
drives a real Chromium from code), looking for error screens and console errors. It then used the components for real:
hover and diagonal moves into submenus, arrow keys, typeahead, right-click, Escape in nested layers, popups near the
edge of the window, swipe, toast timing, focus return and the dark theme. That is how the hover card bug in Step 38 was
found.

To try them yourself, run each in its own terminal:

```powershell
pnpm storybook:react
```

```powershell
pnpm storybook:angular
```

React opens on http://localhost:6006 and Angular on http://localhost:6007.

### Not built yet in batch B (ideas for later)

A menubar (File / Edit / View), tooltips that follow the mouse, drawers with snap points (half open, fully open),
resizable drawers, toasts that stack like cards and expand on hover, and keeping the browser checks above as a
permanent test suite.

```powershell
git add README.md CONTRIBUTING.md packages/core/README.md docs/BUILD_LOG.md
git commit -m "Document batch B components in the README"
```

## Step 43. Accordion

**What:** headings that show and hide the text below them: FAQs, settings, filters.

- React: `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`.
- Angular: `<nexa-accordion [(value)]="open">` with `<nexa-accordion-item value="a" heading="…">`, and
  `nexaAccordionIcon`, `nexaAccordionHeading`, `nexaAccordionChevron` to replace parts.

**Features:** one or several open at a time, always one open (`collapsible` off), 4 variants (line, contained,
separated, plain), 3 sizes, descriptions, icons, chevron on either side, disabled items, controlled or not.

**How and why:**

- Each title is a real `<button>` inside a `role="heading"`. Screen reader users jump from heading to heading, so
  `headingLevel` must fit the page. Up/Down/Home/End move between titles.
- CSS can't animate to `height: auto`. The panel is a grid with one row, and a row _can_ animate from `0fr` to `1fr`,
  so no JavaScript has to measure anything.
- Closed panels stay in the page, so text typed in them survives. The `inert` attribute keeps Tab and screen readers
  out while they are closed.
- The value is always a list, also when only one can be open. One shape is easier to work with than two.

**Files:** `packages/core/src/accordion/`, `packages/tokens/src/components/accordion.css`,
`packages/react/src/accordion/`, `packages/angular/src/lib/accordion/`.

```powershell
git add packages/core/src packages/tokens/src/components/accordion.css packages/react/src packages/angular/src .changeset/add-accordion.md docs/BUILD_LOG.md
git commit -m "Add Accordion component (core, tokens, React, Angular)"
```

## Step 44. Pagination

**What:** buttons to the pages of a long list, plus everything a table footer needs.

- React: `<Pagination count={12} />` or `<Pagination total={243} pageSize={10} />`. Angular: `<nexa-pagination>` with
  `[(page)]` and `[(pageSize)]`.

**Features:** 3 variants, 3 sizes, round or square, how many pages to show around the current one and at the ends,
first/last buttons, a compact "Page 6 of 12", real links (`getHref`), "11–20 of 243", rows per page, go to page, and
every text can be translated (`labels`).

**How and why:**

- `getPaginationItems` in core decides which numbers and "…" to show. It always gives the same number of items, so the
  Next button stays under the mouse while you click through. A gap of one page shows that page instead of "…".
- At the last page, Next gets `aria-disabled` and not `disabled`. A button that becomes `disabled` loses the keyboard
  focus, and the user has to start again at the top of the page.
- Changing the rows per page keeps the first visible row on screen: row 41 stays in view, whatever its page is now.
- With `getHref` every page is a real link: open in a new tab works, and so do search engines. Ctrl+click is left to the
  browser.

**Files:** `packages/core/src/pagination/`, `packages/tokens/src/components/pagination.css`,
`packages/react/src/pagination/`, `packages/angular/src/lib/pagination/`.

```powershell
git add packages/core/src packages/tokens/src/components/pagination.css packages/react/src packages/angular/src .changeset/add-pagination.md docs/BUILD_LOG.md
git commit -m "Add Pagination component (core, tokens, React, Angular)"
```

## Step 45. Stepper

**What:** shows where you are in a process with several steps, such as a checkout.

- React: `Stepper`, `StepperList`, `Step`, `StepperPanel`, `StepperNext`, `StepperPrevious`, `useStepper`.
- Angular: `<nexa-stepper [(value)]="step">` with `<ol nexaStepperList>`, `<li nexaStep label="…">`,
  `<div [nexaStepperPanel]="0">`, `<button nexaStepperNext>` and `<button nexaStepperPrevious>`.

**Features:** horizontal or vertical, solid/outline/dot, 3 sizes, labels beside or below, descriptions, optional, error,
loading and disabled steps, own icons, clickable steps (all of them, or only up to where you are), content under a
vertical step, a "complete" panel for after the last step.

**How and why:**

- The value is the index of the current step, counted from 0. When it equals the number of steps, all is done.
- The steps are an ordered list (`<ol>`) and the current one has `aria-current="step"`. "Completed" and "Error" are also
  there as hidden text, because a colour or a check mark says nothing to a screen reader.
- Panels of other steps are hidden, not removed, so going back shows what was typed.
- **To check a form before moving on,** use your own button instead of the ready-made one: check first, then call
  `next()` from `useStepper()` (React) or from `<nexa-stepper #s="nexaStepper">` (Angular).

**Files:** `packages/core/src/stepper/`, `packages/tokens/src/components/stepper.css`, `packages/react/src/stepper/`,
`packages/angular/src/lib/stepper/`.

```powershell
git add packages/core/src packages/tokens/src/components/stepper.css packages/react/src packages/angular/src .changeset/add-stepper.md docs/BUILD_LOG.md
git commit -m "Add Stepper component (core, tokens, React, Angular)"
```

## Step 46. Select, and the list it shares with Combobox

**What:** pick one or more options from a list.

- React: `<Select label="Fruit" options={options} />`. Angular: `<nexa-select label="Fruit" [options]="options">`, which
  works with `[(value)]`, `ngModel` and reactive forms.
- An option is `{ value, label, description?, disabled?, group? }`.

**Features:** single or multiple, groups, descriptions, disabled options, clear button, loading and empty texts, "Apple,
Banana +1" when many are chosen, your own drawing of options and of the chosen value, and everything Input has: 3
variants, 3 sizes, label, helper and error text, required, read-only.

**How and why:**

- Why not the browser's `<select>`? Its list can hardly be styled, and it can't show descriptions or avatars. Where that
  doesn't matter, the native one is still a fine choice: Pagination uses it for the rows per page.
- Options are data, not child elements. The component must know all labels while the list is closed: to show the chosen
  one and to jump when you type.
- **Focus never moves into the list.** It stays on the field, and `aria-activedescendant` holds the id of the
  highlighted option, which the screen reader then reads. This is the "select-only combobox" of the ARIA Authoring
  Practices, the W3C's guide for accessible widgets.
- Keyboard: arrows, Enter and Space open. In the list: arrows, Home/End, PageUp/PageDown, or type the first letters.
  Enter chooses, Tab chooses and moves on, Escape closes only the list and not a dialog around it.
- With a `name`, hidden inputs are added, so a normal HTML form sends the value.
- The list itself (`listbox`) is shared with Combobox. It isn't exported from React or Angular as a component.

**A bug found in the browser:** in a low window, a long list opened without showing the chosen option. The list scrolled
to it first and was made smaller after that, when the positioning found out how much room there was. `positionFloating`
now has `onFirstPosition`, and the list scrolls once more at that moment. jsdom has no layout, so unit tests can't see
this.

**Files:** `packages/core/src/select/`, `packages/core/src/listbox/`, `packages/core/src/utils/floating.ts`,
`packages/tokens/src/components/select.css` and `listbox.css`, `packages/react/src/select/` and `listbox/`,
`packages/angular/src/lib/select/` and `listbox/`. The commit is in the next step, because the shared list and Combobox
use each other's code.

## Step 47. Combobox

**What:** a text field that searches its options. Also called autocomplete.

- React: `<Combobox label="Country" options={countries} />`. Angular: `<nexa-combobox>`, with the same options and form
  support as `nexa-select`.

**Features:** everything Select has, plus: search anywhere in the text or only at the start, or your own function; extra
`keywords` ("Holland" finds Netherlands); the matching letters highlighted; several values as chips with a ×; a maximum;
hiding what is already chosen; creating new options; options from a server; `limit` for very long lists.

**How and why:**

- What you type and what is chosen are two things. Typing only searches. Leaving the field without choosing puts the
  chosen text back, so the field never shows something that isn't a value.
- Accents don't matter: `normalizeSearch` splits "ô" into "o" and a separate accent (`normalize("NFD")`) and drops the
  accent, so "cote" finds "Côte d’Ivoire".
- Options from a server: set `filter={false}`, load on `onInputChange` / `(inputChange)` and pass new `options`. The
  component remembers the labels of chosen options, so they stay visible when the next search doesn't return them.
- Escape first closes the list, and only then clears. Backspace in an empty field removes the last chip.
- Drawing 5,000 rows is slow, finding them isn't. `limit={50}` searches all of them and draws the first 50.

**Files:** `packages/core/src/combobox/`, `packages/tokens/src/components/combobox.css`,
`packages/react/src/combobox/`, `packages/angular/src/lib/combobox/`.

```powershell
git add packages/core/src packages/tokens/src/components packages/react/src packages/angular/src .changeset/add-select.md .changeset/add-combobox.md docs/BUILD_LOG.md
git commit -m "Add Select and Combobox components (core, tokens, React, Angular)"
```

## Step 48. README rows, and a full check in real browsers

**What:** the Components table in `README.md` lists the five new components.

**Check 1, the pipeline:**

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

→ 18 of 18 tasks successful, 421 unit tests.

`--concurrency=3` lets Turbo run three tasks at a time instead of ten. With ten, both Storybook builds and the tests
fought over the processor, and seven React tests failed because they took longer than 5 seconds. Run alone they all pass.
So when a test fails with "timed out", run it again by itself before looking for a bug.

**Check 2, a real browser.** All 133 new stories were opened in both Storybooks with a throwaway Playwright script, without
error screens or console errors. It then used them for real: opening and closing, arrow keys, typing to jump, searching,
chips, creating, options from a server, a select inside a dialog, a low window and the dark theme. That is how the
scrolling bug in Step 46 was found.

### Not built yet in batch C (ideas for later)

Drawing only the visible rows of a very long list (virtual scrolling), loading more options while scrolling, a "select
all" row, dragging accordion items, and a stepper for phones that shows only "Step 2 of 4".

```powershell
git add README.md docs/BUILD_LOG.md
git commit -m "Document batch C components in the README"
```

## Step 49. Slider

**What:** choose a number, or a range, by dragging.

- React: `<Slider label="Volume" defaultValue={40} />`. Angular: `<nexa-slider label="Volume" [(value)]="volume" />`, which
  also works with `ngModel` and reactive forms.
- A number gives one thumb. A list, such as `[20, 60]`, gives a thumb for each number.

**Features:** min, max, step, marks with or without text (or only the marks can be chosen), a minimum distance between
thumbs, horizontal or vertical, reversed, the filled part normal/inverted/none or starting from any value ("Balance"), a
bubble with the value, your own number format, 3 sizes, colours, label, helper and error text, read-only.

**How and why:**

- Why not `<input type="range">`? It has one thumb only, and every browser needs different CSS for it.
- There are two events. `onValueChange` / `(valueChange)` runs all the time while dragging: use it to show the number.
  `onValueCommit` / `(valueCommit)` runs once, when you let go: use it to load data.
- Every thumb has `role="slider"` with its value, so a screen reader says "Minimum, €20". Keys: arrows, PageUp and
  PageDown for bigger steps, Home and End.
- Dragging uses **pointer events**: one set of events for mouse, finger and pen. `setPointerCapture` keeps sending them
  to the slider when the pointer leaves it.
- When two thumbs are on the same spot, the direction you drag in decides which one moves. Otherwise they could get stuck
  at the end of the rail.
- `0.1 + 0.2` is `0.30000000000000004` in JavaScript, so values are rounded to the number of decimals in `step`.
- Angular: what every form field repeats (disabled, invalid, touched) is now in one base class, `NexaFormControl`. The
  older components can move to it later.

**Files:** `packages/core/src/slider/`, `packages/tokens/src/components/slider.css`, `packages/react/src/slider/`,
`packages/angular/src/lib/slider/`, `packages/angular/src/lib/utils/form-control.ts`.

```powershell
git add packages/core/src/slider packages/tokens/src/components/slider.css packages/react/src/slider packages/angular/src/lib/slider packages/angular/src/lib/utils/form-control.ts .changeset/add-slider.md
git add packages/core/src/index.ts packages/react/src/index.ts packages/angular/src/public-api.ts
git commit -m "Add Slider component (core, tokens, React, Angular)"
```

## Step 50. Calendar and DatePicker

**What:** a text field for a date with a calendar to pick it from, and the calendar by itself.

- React: `<DatePicker label="Birthday" />` and `<Calendar />`. Angular: `<nexa-date-picker>` and `<nexa-calendar>`, with
  `[(value)]`, `ngModel` and reactive forms.
- `mode` decides the shape of the value: `"2026-12-22"` (single), a list of dates (multiple), or `{ start, end }` (range).

**Features:** typing in many ways ("12/24", "24 dec", "3 jan 2027"), first and last date, disabled days, shortest and
longest period, several months next to each other, week numbers, a today button, presets ("Last 7 days"), your own
drawing of a day (prices), any language, right-to-left, the looks and sizes of Input.

**How and why:**

- **A date is text, not a `Date`.** A JavaScript `Date` is a moment in time, with a time zone. The 22nd at midnight in
  Amsterdam is still the 21st in London, which is how birthdays end up a day off. `"2026-12-22"` is the same everywhere,
  is what `<input type="date">` and most APIs use, and sorts correctly with `<`.
- Names of months and days come from `Intl.DateTimeFormat`, which is built into the browser. So there is no date library,
  and `locale="nl-NL"` is enough to get Dutch names, Monday first and DD-MM-YYYY.
- What you type becomes the value on Enter or when you leave the field. Something that isn't an allowed date is put back,
  so the field never shows a date that isn't the value.
- A period is only a value when both ends are there. Until then it is `null`.
- The calendar is a `grid`, as the ARIA Authoring Practices advise: Tab goes to one day, the arrows move from there,
  PageUp/PageDown change the month and with Shift the year. A click on the title goes to months, and again to years.
- Disabled days can be reached with the arrows but not chosen. Skipping them would make the arrows jump around.
- In core, the calendar is a set of functions that take a state and give back a new one (`navigateCalendar`,
  `chooseCalendarDate`). They know nothing of React or Angular, which makes them easy to test.
- The calendar opens in the existing Popover. Popover closes when you press outside it, but the text field is outside
  too. Its new `insideRefs` (React) and `insideElements` (Angular) list what may be pressed without closing.

**After adding a CSS file, restart Storybook.** The list of component stylesheets is made when Storybook starts, so in a
running one new components have no styling.

**Files:** `packages/core/src/calendar/` and `date-picker/`, `packages/tokens/src/components/calendar.css` and
`date-picker.css`, `packages/react/src/calendar/` and `date-picker/`, `packages/angular/src/lib/calendar/` and
`date-picker/`, and Popover in React and Angular.

```powershell
git add packages/core/src packages/tokens/src/components packages/react/src packages/angular/src .changeset/add-date-picker.md
git commit -m "Add Calendar and DatePicker components (core, tokens, React, Angular)"
```

## Step 51. README rows, and a full check in a real browser

**What:** the Components table in `README.md` lists Slider, Calendar and DatePicker.

**Check 1, the pipeline:**

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

→ 18 of 18 tasks successful, 489 unit tests.

**Check 2, a real browser.** A throwaway Playwright script used the new components in both Storybooks: dragging with mouse
and finger, a range whose thumbs can't pass each other, vertical, typing dates, picking with the keyboard, periods,
Escape inside a dialog (closes only the calendar), and clicks outside. Dark theme and right-to-left were checked on
screenshots. That showed two flaws that unit tests can't see: the field for a period cut off "MM/DD/YYYY", and the
Arabic day names ran into each other, because Arabic has no short ones. Those now use one letter.

### Not built yet in batch D (ideas for later)

A time picker, date and time in one field, picking only a month or a year, other calendars than the Gregorian one, and a
full-screen calendar on phones.

```powershell
git add README.md docs/BUILD_LOG.md
git commit -m "Document batch D components in the README"
```

## Step 52. Clearer text for the dates that don't fit

**What:** with `mode="multiple"` the DatePicker showed "Dec 22, Dec 23 +1". It now says "Dec 22, Dec 23 & 1 more".

**How and why:**

- The text is a label like the others, so it can be translated: `labels={{ more: (count) => "en nog " + count }}` in
  React, `[labels]` in Angular. It is a function, because the number isn't in the same place in every language.
- The field is a bit wider in this mode. Otherwise the end of the text, the part that says there is more, is cut off
  first.
- Select said "+1" too and got the same text in a second commit. Its texts are separate props, so there it is
  `moreText={(count) => "en nog " + count}`.

**Files:** `date-picker` in core, tokens, React and Angular, and `select` in core, React and Angular.

```powershell
git add packages docs/BUILD_LOG.md
git commit -m "Say how many more dates are chosen in DatePicker"
git commit -m "Say how many more options are chosen in Select" -- packages docs/BUILD_LOG.md
```

## Step 53. DataTable, on TanStack Table for now

**What:** the last component of version 1. A table that sorts (Shift+click for a second column), searches, filters per
column, pages, selects, opens details, shows trees, groups with totals, resizes, moves, pins and hides columns, draws only
the rows in view, and exports CSV.

**The tool:** [TanStack Table](https://tanstack.com/table) is a table _engine_ without any HTML: rows and settings go in,
the rows to show come out. Its core package works without a framework, so React and Angular share it.

```powershell
pnpm --filter @nexa-ui/core add @tanstack/table-core@^9.3.1
```

Not the newest version, on purpose. 9.3.6 came out the same day, and pnpm's `minimumReleaseAge` guard holds back brand-new
packages, because a hacked release is usually found within days. pnpm offered to add an exception to
`pnpm-workspace.yaml`. A slightly older version is the safer choice.

**How and why:**

- **TanStack is hidden.** Only `packages/core/src/data-table/engine.ts` imports it, and none of its types are in our API.
  Apps only see our `DataTableColumn` and `DataTableState`. That makes it replaceable, see below.
- **TanStack does the rows, we do the rest.** It filters, groups, sorts, opens and pages. What a value is, how values
  compare, when a filter matches, totals, selecting, and the order and width of columns are our own code.
- **One state object** holds all that the user can change: `{ sort, search, filters, page, selected, … }`. Every action is
  a small function from one state to the next, such as `toggleSort(state, column)`. Easy to test and to save.
  React: `state`, `defaultState`, `onStateChange`. Angular: `[(state)]`. You may give only a part of it.
- **A real `<table>`**, not `role="grid"`. Screen readers already know tables, and a grid takes over the arrow keys.
- **The mouse part is shared.** `attachDataTable` in core does resizing, dragging, the places of pinned columns and
  scrolling, for both frameworks. All of it also works by keyboard or from the menu of a column.
- **Your own content:** in React a function per column (`cell: (row) => …`), in Angular a template
  (`<ng-template nexaTableCell="name" let-row>`).
- **CSV export** puts a `'` before text that starts with `=`, `+`, `-` or `@`. Otherwise Excel would run it as a formula.
- `virtual` needs rows of one height, so it doesn't go together with details below a row.

**Bugs worth remembering:**

- Groups didn't sort by their total. TanStack puts `undefined` values last before it asks our compare function, and a
  group row has no value of its own. `sortUndefined: false` turns that off.
- Changing the page size sends two changes in a row, and the second undid the first. Both now start from the newest state.
- In Angular, `(click)="shift = $event.shiftKey"` made checkboxes stop working: when a listener gives `false`, Angular
  cancels the click. It is a method now, which gives nothing.
- `<nexa-data-table manual>` did nothing, because a bare attribute is `""`, and that counts as false. The input now turns
  `""` into `true`.
- Icons were invisible and titles of right-aligned columns stood left in Angular only. Its components add an element of
  their own, so CSS with `>` (direct child) didn't match. The icon is now the `<svg>` itself.

**Files:** `packages/core/src/data-table/`, `packages/tokens/src/components/data-table.css`,
`packages/react/src/data-table/`, `packages/angular/src/lib/data-table/`, and `utils/download.ts` in both.

**Check 1, the pipeline:**

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

→ 18 of 18 tasks successful, 561 unit tests. The first run failed: three other Storybooks were busy rebuilding, so the test
workers of Angular could not start in time. Close Storybooks you do not use, or lower `--concurrency`.

**Check 2, a real browser.** A throwaway Playwright script used both Storybooks: resizing and dragging with the mouse,
Shift to select a range, a date picker inside a filter, pinned columns (also right-to-left), 10,000 rows, export, and a
pretend server. Dark theme was checked on screenshots.

```powershell
git add packages/core packages/tokens/src packages/react/src packages/angular/src pnpm-lock.yaml .changeset/add-data-table.md README.md docs/BUILD_LOG.md
git commit -m "Add DataTable component (core, tokens, React, Angular)" -- packages pnpm-lock.yaml .changeset README.md docs
```

### Later: our own engine instead of TanStack

**Why:** one dependency less for everybody who installs the kit, and no waiting for, or being broken by, another project's
releases. TanStack was chosen for version 1 to save time. Apps should not notice the switch.

**How:**

1. Rewrite `packages/core/src/data-table/engine.ts` only. Keep what it exports: `createDataTableEngine()`, whose
   `compute({ data, columns, state, … })` returns `{ rows, matching, total, page, pageCount }`, and `isManual`.
2. `engine.test.ts` describes what it must do. It never mentions TanStack, so it has to pass unchanged. So do the tests
   and stories of React and Angular.
3. Remove the package: `pnpm --filter @nexa-ui/core remove @tanstack/table-core`.
4. Compare the speed in the story "Ten Thousand Rows", and add a changeset.

**What the engine has to do itself:**

| Part     | What to look out for                                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Filter   | In a tree, a parent stays when a child matches. `matchesFilter` is already ours.                          |
| Group    | Several levels, ids that stay the same when the data changes, and totals per group.                       |
| Sort     | Several columns, equal rows keep their order, groups sort by total, each level of a tree sorts by itself. |
| Open     | Rows of closed groups and parents are left out. `"all"` opens everything.                                 |
| Page     | Count groups or rows as now, correct a page that no longer exists, and skip steps that the server does.   |
| Remember | Do again only what changed: a new page must not sort 10,000 rows again. TanStack does this for us now.    |

The last row is the most work to get right. The rest are short functions, as comparing, filtering and totals are done.

### Not built yet in DataTable (ideas for later)

Editing cells, dragging rows, filters with a choice of "contains" or "is not", rows of different heights with `virtual`,
rows as cards on phones, opening a tree by itself to show what a search found, and copying a range of cells.

## Step 54. Actions in the DataTable: for a row, and for the selected rows

**What:** a new story "Row Actions", actions in the story "Pinned Columns", and one new option for a column: `actions: true`.

**How and why:**

- **Buttons per row** were possible already, as a cell can hold anything. But such a column still counted as data: it could
  be sorted and grouped on, and it was an empty column in the CSV file. `actions: true` says that there are only buttons
  in it. That also puts them next to each other, at the end.

  ```tsx
  // React: a column. Angular: <ng-template nexaTableCell="actions" let-row> … </ng-template>
  { id: "actions", header: "Actions", actions: true, cell: (row) => (
    <>
      <Button size="sm" disabled={row.status === "blocked"}>Edit</Button>
      {row.status === "invited" && <Button size="sm">Resend</Button>}
    </>
  ) }
  ```

- **Depending on the status** needs no option of its own. You get the row, so a plain `if` decides what is shown or
  disabled. Our own list of rules would be harder to read and could do less.
- **For the selected rows** there is `bulkActions` (React) or `nexaTableBulkActions` (Angular). It gets the rows too, so
  "Block 3" can count only the ones that can be blocked. "Pinned Columns" had checkboxes but forgot to show this.
- **More than two or three buttons?** Keep the main one visible and put the rest in a Menu, as in the story. Give the
  "⋯" button a name with the row in it, for screen readers.
- **Pin it:** `pinned: { end: ["actions"] }` keeps the buttons in view while scrolling sideways.

**Check:** the pipeline (18 of 18 tasks, 564 unit tests), and both stories used in a real browser.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
git add packages docs/BUILD_LOG.md .changeset/add-data-table.md
git commit -m "Add action columns to DataTable" -- packages docs/BUILD_LOG.md .changeset/add-data-table.md
```

## Step 55. Modes of the DataTable together

**What:** a story "Combined" with stripes, details, grouping, pinned columns, totals and selecting in one table. Trying
that showed two flaws, which are fixed.

**How and why:**

- **Modes are separate props**, so you turn on what you need: `striped groupable pinnable` plus `renderDetail` (React) or
  `<ng-template nexaTableDetail>` (Angular). What is grouped, pinned and open is in the state.
- **The name of a group wrapped** when the first column was pinned: its cell was only as wide as the column with the
  arrows. Now it spreads over all columns pinned at the start, and it stays on one line.
- **Details scrolled away sideways** with the table. They now stay in view with `position: sticky`. That needs a width, and
  CSS can't ask for the width of what is visible, so `attachDataTable` measures it and passes it on as the CSS variable
  `--nexa-view-width`. A container query could do it too, but then the table would no longer size itself to its content.

**What doesn't go together:**

| Together                          | What happens                                                 |
| --------------------------------- | ------------------------------------------------------------ |
| `virtual` and details             | `virtual` is off: it needs rows of one height                |
| a tree and grouping               | the tree wins, grouping is ignored                           |
| grouping and pages                | a page counts groups, so an open group makes the page longer |
| grouping and `manual` (a server)  | only the rows that were sent are grouped and added up        |
| grouping and `selection="single"` | groups have no checkbox                                      |
| `expanded: "all"`                 | opens groups and details, because they share one list        |

**Check:** the pipeline (18 of 18 tasks, 565 unit tests), and the story in a real browser, scrolled sideways, also
right-to-left.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
git add packages docs/BUILD_LOG.md
git commit -m "Let DataTable modes work together better" -- packages docs/BUILD_LOG.md
```

## Step 56. Selected rows come with actions

**What:** every DataTable story in which you can select rows now has a button for the selected rows. The bar with those
buttons now also works with `selection="single"`.

**The advice for apps:** when people can select rows, show what they can do with them. A checkbox that leads nowhere is
confusing. Give `bulkActions` (React) or `<ng-template nexaTableBulkActions>` (Angular), and the bar appears as soon as a
row is selected.

**How and why:**

- **It stays optional.** Only the app knows what can be done, so the kit can't add a button by itself. And sometimes
  choosing is all there is to do, such as picking a customer in a form that has its own Save button.
- **One row:** the bar used to be hidden with `selection="single"`, also when the app gave it buttons. Now it shows if
  there are buttons. Without them it stays away, as the checkbox itself already says what is selected.
- **In the stories** the button is in one place: `meta.args` in React, the `table()` helper in Angular. New stories get it
  by themselves. What it would do shows up in the Actions panel of Storybook, with `action()` from `storybook/actions`.

**Check:** the pipeline (18 of 18 tasks, 567 unit tests), and all 8 stories with selection in a real browser.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
git add packages docs/BUILD_LOG.md
git commit -m "Show DataTable actions for every selection" -- packages docs/BUILD_LOG.md
```

## Step 57. Icon and coloured actions

**What:** Button has a `color` and an `iconOnly` option, menu items can be green and amber too, and the DataTable has a story
"Icon Actions" with both, per row and for the selected rows. Button has new stories "Colors", "With Icon" and "Icon Only".

The DataTable itself didn't change: a cell can hold any button. Button was what fell short. It had red only, and an icon
in it had no size of its own.

```tsx
// React
<Tooltip content="Delete Zoë" relationship="label">
  <Button iconOnly size="sm" variant="ghost" color="danger"><TrashIcon /></Button>
</Tooltip>

// Angular
<button nexaButton iconOnly size="sm" variant="ghost" color="danger" nexaTooltip="Delete Zoë" tooltipRelationship="label">
  <svg>…</svg>
</button>
```

**How and why:**

- **Colour and variant are separate.** The variant says how loud a button is: filled, tinted or only text. The colour says
  what it is about. Together that is 15 looks from 5 small CSS rules, as each colour sets four values and the variant picks
  from them. `variant="danger"` still works and looks the same.
- **Never only the colour.** About 1 in 12 men can't tell red from green well. So a coloured button also has a text, or
  an icon with a tooltip.
- **An icon needs a name.** A screen reader would just say "button". A Tooltip with relationship "label" gives both the
  hint and the name. In a table, put the row in it: "Delete Zoë", as ten buttons called "Delete" say little.
- **Contrast:** white on the green and blue tokens is hard to read. In buttons they are mixed with their darker text
  colour. All colours now have at least 4.5 to 1, the WCAG AA norm, in light and dark and also on hover.
- **Your own icons:** the kit has no icon set. Any `<svg>` in a button gets the size of the text, unless it has a `width`.
- **When to use which:** icons alone in rows, where there is little room and people learn them quickly. Icon and text in the
  bar for selected rows, where one click changes many rows.

**Files:** `button` in core, tokens, React and Angular, `menu` in core and tokens, and the stories of `data-table`.

**Check:** the pipeline (18 of 18 tasks, 571 unit tests), and a real browser for the contrast, the sizes, the tooltips and
every action. If test workers "fail to start", the computer is too busy: use `--concurrency=2`.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=2
git add packages docs/BUILD_LOG.md README.md .changeset
git commit -m "Add colours and icon-only to Button, with icon actions in DataTable" -- packages docs/BUILD_LOG.md README.md .changeset
```

## Step 58. The new name, and everything ready for npm

**What:** the kit is now called **nexa-ui**, after the npm organization `nexa-ui`. The packages have version 0.1.0, a licence,
and checks that run on GitHub for every push. Nothing is published yet: [PUBLISHING.md](PUBLISHING.md) explains how to do
that, for a beginner.

**The names.** One prefix, `nexa`, took the place of `axe` everywhere:

| Where                 | Before                      | Now                           |
| --------------------- | --------------------------- | ----------------------------- |
| Packages              | `@axe-ui/react`             | `@nexa-ui/react`              |
| The stylesheet        | `@axe-ui/tokens/axe-ui.css` | `@nexa-ui/tokens/nexa-ui.css` |
| CSS classes           | `.axe-button`               | `.nexa-button`                |
| CSS variables         | `--axe-color-primary`       | `--nexa-color-primary`        |
| Dark theme            | `data-axe-theme="dark"`     | `data-nexa-theme="dark"`      |
| Angular selectors     | `axe-input`, `axeButton`    | `nexa-input`, `nexaButton`    |
| Angular classes       | `AxeButton`                 | `NexaButton`                  |
| Angular import groups | `AXE_DATA_TABLE`            | `NEXA_DATA_TABLE`             |

React components never had a prefix, so `Button` stays `Button`. The earlier steps in this log use the new names too, so you
can follow them. The folder and the GitHub repo are still called `axe-ui-kit`.

**Why one prefix:** if a class was `axe-` and a package `nexa-`, people would have to remember which is which. And renaming is
only free before the first release. After it, every app that uses the kit would break.

**How:** a find and replace over every file Git knows, except the lockfile, in Git Bash. The rules look at the letters around
`axe`, so words such as "relaxed" stay as they are:

```bash
git ls-files -z -- . ':!pnpm-lock.yaml' ':!AGENTS.md' | xargs -0 perl -i -pe '
  s/(?<![A-Za-z])axe(?![a-z])(?!-ui-kit)/nexa/g; s/Axe(?=[A-Z])/Nexa/g; s/\bAXE_/NEXA_/g;'
```

Then `pnpm install`, which links the packages under their new names, and Prettier on the changed files, as the new names are
one letter longer.

**Ready for npm:**

- **Licence:** MIT, in `LICENSE` and in every package. `package.json` said MIT already, but the text was missing.
- **Links and keywords** in each `package.json`, and a README per package, as that is what the npm page shows.
- **Versions:** `pnpm version-packages` turned all the notes in `.changeset/` into 0.1.0 and four changelogs.
- **React in Next.js:** the built file starts with `"use client"`. Without it, Next.js apps have to wrap every component. Vite
  prints a harmless warning about that line (`MODULE_LEVEL_DIRECTIVE`).
- **No source maps for the types:** they pointed at `src/`, which isn't in the packages.
- **`pnpm check-pack`:** a rehearsal of publishing that uploads nothing.
- **GitHub Actions** (`.github/workflows/ci.yml`): GitHub runs the build, tests, lint, types, both Storybooks and
  `check-pack` on a clean Linux computer. It has read-only rights, so it can't publish.

**Check:** the pipeline (18 of 18 tasks), and the packed files in two new apps outside this repo:

```powershell
pnpm --filter "./packages/*" -r pack --pack-destination C:\temp\nexa-packs
# then in a new Vite (React) or Angular app:
npm install C:\temp\nexa-packs\nexa-ui-core-0.1.0.tgz C:\temp\nexa-packs\nexa-ui-tokens-0.1.0.tgz C:\temp\nexa-packs\nexa-ui-react-0.1.0.tgz
```

Both apps built, and in a real browser a button, a text field, a select, a dialog and sorting a table all worked.
A new Angular app warns when its first download is over 500 kB. With the DataTable you pass that. It is only a warning, and you
can raise it in `angular.json` under `budgets`, or load that page lazily.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
pnpm check-pack
```

```powershell
git add .changeset .github docs packages CONTRIBUTING.md LICENSE README.md package.json pnpm-lock.yaml
git commit -m "Rename to nexa-ui and prepare version 0.1.0"
```

## Step 59. GitHub publishes new versions

**What:** version 0.1.0 is on npm, published by hand. From now on GitHub can do it: push a change with a note, merge the pull
request "Version Packages", and the new version goes to npm. The steps and the settings are in [PUBLISHING.md](PUBLISHING.md).

**How:** `.github/workflows/release.yml` runs on every push to `main`, as five jobs:

| Job       | What it does                                                   | Its rights                   |
| --------- | -------------------------------------------------------------- | ---------------------------- |
| `check`   | Everything in `ci.yml`. If it fails, the rest is skipped       | Read                         |
| `plan`    | Asks Changesets if there is something to version or to publish | Read                         |
| `version` | Opens or updates the pull request "Version Packages"           | Write code and pull requests |
| `pack`    | Builds the packages that aren't on npm yet, and packs them     | Read                         |
| `publish` | Uploads those files to npm, adds tags and a GitHub release     | Write code, sign in to npm   |

**Why like this:**

- **Several small jobs**, so the one that can publish does as little as possible. Building runs code from hundreds of
  packages. If one of those were ever bad, it could not publish in our name.
- **No npm token.** npm trusts this workflow file in this repo ("trusted publishing"). A token can leak and expires.
- **The Changesets action is pinned** to one exact commit, not only to a version, because a version label can be moved to
  other code. `# v2.2.0` behind it says which version it is.
- **`ci.yml` no longer runs by itself on `main`**, as `release.yml` starts it. It does run on the "Version Packages" pull
  request, after you click "Approve workflows to run": GitHub doesn't start checks by itself for its own pull requests.

**Check:** both files against the official schema for workflows. In a copy of the repo, a test note gave tokens 0.1.1 and left
the other packages alone, the plan listed only tokens, and packing made only that file. The upload itself can't be
tried without releasing something, so the first real release is its test.

```powershell
git add .github/workflows docs/PUBLISHING.md docs/BUILD_LOG.md CONTRIBUTING.md
git commit -m "Let GitHub publish new versions to npm" -- .github/workflows docs/PUBLISHING.md docs/BUILD_LOG.md CONTRIBUTING.md
```

## Step 60. The docs website

**What:** a website for the kit in `apps/docs`: a home page, guides (React, Angular, theming, forms) and a page for each of
the 29 components. Each page has a "Try it" with options to change, live examples, the code to copy, the keys, accessibility
notes and a table of all options. One switch at the top turns the whole site from React to Angular. It isn't online yet.

```powershell
pnpm install
pnpm docs:dev       # work on it: http://localhost:4321
pnpm docs:build     # make the real site, in apps/docs/dist
pnpm --filter @nexa-ui/docs preview   # look at that real site, on the same address
```

After a change in `packages/`, start `pnpm docs:dev` again: it builds the packages first.

**The tools:**

- **Astro** makes the pages. It turns everything into plain HTML files while building, so any host can serve them for free
  and search engines can read them. Next.js or Angular would tie the site to one framework. Astro can show React and Angular
  on the same page, and only loads the one you chose.
- **MDX** (`@astrojs/mdx`) is Markdown in which you can use components, such as `<Example name="button/colors" />`.
- **`@astrojs/react`** runs the React components.
- **`@analogjs/vite-plugin-angular`** compiles the Angular examples. Vite, the tool under Astro, can't do that by itself.
- **Shiki** colours the code. It comes with Astro.

**How it works:**

- **An example is two files**, `examples/button/colors.tsx` and `colors.ng.ts`. The page runs the file and shows the same file
  as code, so the code on the page always works.
- **First plain HTML, then alive.** The HTML already shows each example. When it comes near the screen,
  `src/runtime/demos.ts` puts the real React or Angular component in its place.
- **The tables of options write themselves.** `scripts/generate-api.ts` reads the types, comments and default values of the
  packages with the TypeScript compiler. They can't get out of date.
- **The site uses the kit**: the search is our Dialog with our Combobox, the menu on a phone is our Drawer.
- **It stays out of npm:** `"private": true`, and `check-pack` only looks in `packages/`. It has no `version`, so Changesets
  leaves it alone.

**Good to know:**

- `apps/*` is new in `pnpm-workspace.yaml`. That is how pnpm finds the site.
- `apps/docs/turbo.json` adds two things to the main one: the types are checked after the build, as both write the same files,
  and the address of the site (below) makes a new build.
- **Angular error NG0401** came up at first. The Angular plugin saw that Astro builds HTML on the server, and made the browser
  code think it was a server as well. The small plugin `angularInBrowser` in `astro.config.ts` puts that right.
- When the site goes online: `SITE_URL` is its address and `SITE_BASE` the folder, if it isn't at the root.

**Check:** in a real browser, every page in both frameworks, on a computer and on a phone, in light and dark, with no errors in
the console. Also the search, copying, toasts, dialogs, a form, the phone menu and every link. A check of the text contrast found
grey text on grey that was slightly too light. That is fixed on the site. The head of the DataTable still has it (4.3 where 4.5
is the aim), as that is in the kit itself.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
pnpm check-pack
```

```powershell
git add .gitignore .prettierignore CONTRIBUTING.md README.md apps docs/BUILD_LOG.md package.json pnpm-lock.yaml pnpm-workspace.yaml
git commit -m "Add the docs website"
```

## Step 61. The docs site goes online

**What:** every push to `main` puts the docs site online at https://theocaesar.github.io/axe-ui-kit/, with GitHub Pages. The
steps, the one setting on GitHub and what to do if it fails are in [HOSTING.md](HOSTING.md).

**Why GitHub Pages:** it is free for public repos, needs no new account, and the code is on GitHub already.

**How:** `.github/workflows/docs.yml` has two jobs. `build` makes the site and `deploy` puts it online. They use three actions of
GitHub itself:

- **`configure-pages`** tells the build the address and the folder of the site.
- **`upload-pages-artifact`** packs `apps/docs/dist` and hands it to the next job.
- **`deploy-pages`** puts that pack online.

**Why a separate file and not a part of `release.yml`:** npm trusts `release.yml` to publish, so it should do nothing else. It
also means that a small fix of a text is online sooner. The other side of it: a failing test doesn't hold the site back. Only a
failing build does.

**Changed in `astro.config.ts`:** `SITE_BASE || "/"` in place of `??`. With an own domain GitHub gives an empty text as the folder,
and `??` only replaces a value that is missing.

**Check:** the file against the official schema for workflows. The site was built for the folder and served like GitHub does it,
where only `/axe-ui-kit/` exists. Every page, link and file loaded, in React and Angular, and the search and the examples
worked. The upload itself can only be tried on GitHub, so the first push is its test.

```powershell
$env:SITE_URL = "https://theocaesar.github.io"; $env:SITE_BASE = "/axe-ui-kit"; pnpm docs:build
```

```powershell
git add .github/workflows/docs.yml apps/docs/astro.config.ts docs/HOSTING.md docs/BUILD_LOG.md README.md CONTRIBUTING.md
git commit -m "Put the docs site online with GitHub Pages"
```

## Step 62. Seven components for layout and display

**What:** Card, Divider, Chip (or tag), List, Empty state, Stat and Timeline, for React and Angular, each with stories, tests
and a docs page. This is batch 1 of 4 on the way to more components. It is on the branch `dev`, so the live docs site stays
as it is until `dev` is merged into `main`.

**Why a branch:** a push to `main` updates the website and prepares a release. On `dev` you can collect all batches first,
and look at them together.

| Component  | React                                    | Angular                                      |
| ---------- | ---------------------------------------- | -------------------------------------------- |
| Card       | `<Card>` with `<CardHeader>`, …          | `<nexa-card>` with `<nexa-card-header>`, …   |
| Divider    | `<Divider>or</Divider>`                  | `<nexa-divider label="or" />`                |
| Chip       | `<Chip onRemove={…}>`, `<ChipGroup>`     | `<nexa-chip removable>`, `<nexa-chip-group>` |
| List       | `<List>`, `<ListItem>`, `<ListGroup>`    | `<ul nexaList>`, `<li nexaListItem>`         |
| EmptyState | `<EmptyState title="…" action={…}>`      | `<nexa-empty-state emptyTitle="…">`          |
| Stat       | `<Stat label="…" value={…} change={…}/>` | `<nexa-stat label="…" [value]="…" />`        |
| Timeline   | `<Timeline>`, `<TimelineItem>`           | `<ol nexaTimeline>`, `<li nexaTimelineItem>` |

**How and why:**

- **A clickable card is not a big link.** A screen reader would read everything in the card as the name of that link, and a
  button inside a link isn't allowed. So the link is only the title, and an invisible layer of it (`::after`) covers the card.
  The other buttons lie on top of that layer, so they keep working.
- **A divider with a word has no role.** `role="separator"` hides what is in it from screen readers, so "or" would be lost.
- **A chip never has a button in a button.** The × is next to the main button. Its name points at the text of the chip
  (`aria-labelledby`), so it is "Remove design" without you writing that.
- **Focus after removing a chip.** When the focused button disappears, the browser forgets where you were, and Tab starts at
  the top of the page. `attachChipGroup` in core watches the group with a `MutationObserver` and moves focus to the next chip.
  A `MutationObserver` calls you when the page changes, so it also works when the app removes the chip a second later.
- **Lists have `role="list"`**, which looks double on a `<ul>`. Safari doesn't call a list without bullets a list otherwise.
- **`<nexa-list-group>` is not an `<li>`.** HTML ends an `<li>` as soon as the next `<li>` starts, and Angular's templates do
  the same. The rows would have ended up next to the group in place of in it.
- **Up isn't always good.** `goodWhen="down"` on a Stat makes lower costs green. The arrow still points down.
- **Numbers with `Intl.NumberFormat`**, which is built into the browser: 12,480 in English is 12.480 in German.
- **A horizontal timeline uses `subgrid`:** all events share the same three rows (time, line, text), so the line stays straight
  when one text is longer.
- **Names in Angular:** `emptyTitle` and `itemTitle`, not `title`, as the browser shows a `title` as a tooltip.

**Files, per component:** `packages/core/src/<name>/`, `packages/tokens/src/components/<name>.css`, `packages/react/src/<name>/`,
`packages/angular/src/lib/<name>/`, `.changeset/add-<name>.md`. For the docs, everything in `apps/docs/src/` with that name.

**Notes for the next release:** there is one file per component in `.changeset/`, all "minor". They wait there until `dev` is
merged into `main`. Then GitHub opens the "Version Packages" pull request with them.

**Check:** 639 tests, lint, types and all builds. In a real browser, in React and Angular: every story in light and dark, with
text contrast of at least 4.5, on a 320 px wide screen and from right to left. Also clicking a card and the button in it,
choosing a card, where focus goes after removing chips, and closing a group. The eight docs pages (the overview and one per
component) loaded without errors in both frameworks. Found that way: Angular showed "184 ms" and React "184ms". Both now have a
real space, so that it is also read out and copied well.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

Look at them yourself, on the docs site or in Storybook:

```powershell
pnpm docs:dev
```

There is one commit per component and one for the docs. For example:

```powershell
git add .changeset/add-card.md packages/core/src/card packages/tokens/src/components/card.css packages/react/src/card packages/angular/src/lib/card
git commit -m "Add Card"
```

The first push of a new branch needs `-u`, which remembers where it goes. After that, `git push` is enough.

```powershell
git push -u origin dev
```

## Step 63. Nine form components

**What:** FormField, NumberInput, CodeInput, TagsInput, FileUpload, TimePicker, DateRangePicker, Rating and ColorPicker, for React
and Angular, each with stories, tests and a docs page. This is batch 2 of 4, also on the branch `dev`.

| Component       | React                                            | Angular                                                    |
| --------------- | ------------------------------------------------ | ---------------------------------------------------------- |
| FormField       | `<FormField label="…"><select>…</FormField>`     | `<nexa-form-field>` with `nexaFormFieldControl` inside     |
| NumberInput     | `<NumberInput min={1} onValueChange={…} />`      | `<nexa-number-input min="1" [(value)]="…" />`              |
| CodeInput       | `<CodeInput length={6} onComplete={…} />`        | `<nexa-code-input length="6" (completed)="…" />`           |
| TagsInput       | `<TagsInput value={tags} onValueChange={…} />`   | `<nexa-tags-input [(value)]="tags" />`                     |
| FileUpload      | `<FileUpload multiple accept="image/*" />`       | `<nexa-file-upload multiple accept="image/*" />`           |
| TimePicker      | `<TimePicker step={15} />`, value `"09:30"`      | `<nexa-time-picker step="15" />`                           |
| DateRangePicker | `<DateRangePicker presets={["last7Days"]} />`    | `<nexa-date-range-picker [presets]="['last7Days']" />`     |
| Rating          | `<Rating allowHalf />`                           | `<nexa-rating allowHalf />`                                |
| ColorPicker     | `<ColorPicker swatches={…} />`, `<ColorPanel />` | `<nexa-color-picker [swatches]="…" />`, `nexa-color-panel` |

**How and why:**

- **FormField is for controls that aren't from this kit.** Input, Select and the others already have a label, a hint and an
  error. FormField gives those to a plain `<select>`, a file field, or something from another library.
- **NumberInput is a text field, not `<input type="number">`.** The browser's own number field can't show "€ 1.250,50", changes
  when you scroll over it, and lets you type an "e". Ours has `role="spinbutton"`, so screen readers still know what it is.
  `Intl.NumberFormat` tells which signs a language uses, and `parseNumber` in core uses those to read what was typed.
- **CodeInput is one field that looks like six.** Six real fields are hard for screen readers, for pasting and for the code
  your phone offers. So one invisible field lies on top, and the boxes are drawn from its value.
- **TagsInput keeps refused text.** If "red" is already there, the word stays in the field with the reason below it, so
  nothing you typed disappears.
- **FileUpload doesn't send anything.** Every app does that differently. Your app sends the files, and `fileState` tells the
  list how far each one is.
- **A time is text: "09:30".** Like the dates in DatePicker. A JavaScript `Date` always has a day and a time zone too, and then
  9:30 can become 8:30 for someone else.
- **DateRangePicker is DatePicker with other defaults.** The field, the keyboard and the calendar are the same code. New is a
  list of periods by name, such as `"last30Days"`. DatePicker knows those names now as well.
- **Rating is a group of radio buttons.** The browser then gives us the arrow keys, forms and screen readers for free. With
  half stars there are two radio buttons in each star.
- **ColorPicker remembers more than the colour.** Black has no hue: every hue gets you to `#000000`. So the panel keeps hue,
  saturation and brightness itself, or the bar would jump back to red as soon as you reach black.

**Shared in Angular:** `utils/field.ts` has the label, hint and error for fields with a box, and `utils/icon.ts` draws an icon
from a path in core. They are only used inside the package.

**Found in a real browser, not by the tests:** the boxes of CodeInput were squashed when the page gave them no width; five
empty stars in the error colour looked like five red stars, so empty stars are now outlines; on a phone the months of
DateRangePicker were below each other but their names still next to each other; and Angular's forms put classes such as
`ng-invalid` on a field, which made FormField think you had styled it yourself. On the docs site, the overview page also gave
its own list style to the lists inside the small previews.

**Check:** 761 tests, lint, types and all builds. In a real browser, in React and Angular: every story in light and dark, on a
320 px wide screen and from right to left. Also typing, pasting and deleting codes, holding a number button down, dropping and
choosing files, scrolling the times, dragging in the colour square and half stars. The text has a contrast of at least 4.5,
except the dash between two dates in a grey field (4.34), which is only decoration.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

Look at them yourself:

```powershell
pnpm docs:dev
```

There is one commit per component and one for the docs. For example:

```powershell
git add .changeset/add-rating.md packages/core/src/rating packages/tokens/src/components/rating.css packages/react/src/rating packages/angular/src/lib/rating
git commit -m "Add Rating"
```

You do the push yourself. If `dev` is already on GitHub, `git push` is enough; the first time it is:

```powershell
git push -u origin dev
```

## Step 64. Five navigation components

**What:** Breadcrumb, ToggleGroup, Navbar, Sidebar and CommandPalette, for React and Angular, each with stories, tests and a docs
page. This is batch 3 of 4, also on the branch `dev`.

| Component      | React                                                          | Angular                                                       |
| -------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| Breadcrumb     | `<Breadcrumb items={…} maxItems={4} />`                        | `<nexa-breadcrumb [items]="…" maxItems="4" />`                |
| ToggleGroup    | `<ToggleGroup><ToggleGroupItem value="day">…`, `<Toggle>`      | `<nexa-toggle-group><button nexaToggleItem value="day">…`     |
| Navbar         | `<Navbar><NavbarBrand>…<NavbarNav><NavbarLink>…`               | `<header nexaNavbar><a nexaNavbarBrand>…<nav nexaNavbarNav>…` |
| Sidebar        | `<SidebarLayout><Sidebar>…</Sidebar><SidebarMain>…`            | `<nexa-sidebar-layout><nexa-sidebar>…<main nexaSidebarMain>…` |
| CommandPalette | `<CommandPalette items={…} onSelect={…} />`, `<CommandMenu />` | `<nexa-command-palette [items]="…" (itemSelect)="…" />`       |

**How and why:**

- **Breadcrumb takes a list, not separate parts.** Then it can work out itself which pages to hide behind the "…", and
  `getBreadcrumbJsonLd` can make the text search engines read from the same list.
- **ToggleGroup is one stop for the Tab key.** Inside it you use the arrow keys, just like in Tabs. This is called a "roving
  tabindex", and it now has its own helper: `utils/roving-focus.ts` in core. When one button is always on, screen readers hear
  radio buttons, because that is how it behaves.
- **Navbar looks at its own width, not that of the screen.** CSS can do that with a "container query" (`@container`). So a
  Navbar in a narrow column also puts its links behind a button.
- **Sidebar needs a layout around it.** `SidebarLayout` knows whether the sidebar is open, so the button can be anywhere in the
  page. It measures its own width: when that is small, the sidebar slides over the page and works like a Drawer.
- **CommandPalette gives every item a score.** The start of a word counts more than the middle, and "nwfl" still finds "New
  file". `scoreCommand` in core does that, without a library. The search field keeps the focus all the time, and
  `aria-activedescendant` tells screen readers which item is highlighted.
- **Shortcuts are written as `"mod+k"`.** `mod` is ⌘ on a Mac and Ctrl on other computers. `utils/shortcut.ts` compares it with
  the pressed keys, and writes it the way that computer does.

**Found in a real browser, not by the tests:**

- Typing fast and pressing Enter in the Angular CommandPalette chose the item from before the last letter. Angular draws a
  moment after the event, so the list on the screen was old. Now it draws first (`detectChanges`). There is a test for it.
- From right to left, arrows pointed the wrong way. The CSS used `:dir(rtl)`, but the build tool (Lightning CSS, inside Vite)
  rewrites that to a list of languages. Then `<html dir="rtl">` alone does nothing. All CSS now uses `[dir="rtl"]`, also that of
  Rating, which had the same problem since step 63.
- The docs build failed on `localStorage`: a server doesn't have it. The Sidebar example shows how to do it safely, with
  `useSyncExternalStore`.

**Also changed:** Angular tests may take 20 seconds instead of 5 (`packages/angular/src/test-setup.ts`). The biggest one was too
slow when all packages build at the same time.

**Check:** 840 tests, lint, types and all builds. In a real browser, in React and Angular: every story in light and dark, on a
320 px wide screen and from right to left, and all keys and buttons of the five. All text has a contrast of at least 4.5.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

Look at them yourself:

```powershell
pnpm docs:dev
```

There is again one commit per component, one for the docs, and one for the Rating fix. You do the push yourself:

```powershell
git push -u origin dev
```

## Step 65. Tree view, Carousel and Kanban board

**What:** TreeView, Carousel and Kanban, for React and Angular, each with stories, tests and a docs page. This is batch 4 of 4, on
the branch `dev`. With these, all 24 components of the plan are there.

| Component | React                                        | Angular                                                        |
| --------- | -------------------------------------------- | -------------------------------------------------------------- |
| TreeView  | `<TreeView items={…} onItemPress={…} />`     | `<nexa-tree-view [items]="…" (itemPress)="…" />`               |
| Carousel  | `<Carousel aria-label="…"><CarouselSlide>…`  | `<section nexaCarousel ariaLabel="…"><div nexaCarouselSlide>…` |
| Kanban    | `<Kanban columns={…} onColumnsChange={…} />` | `<nexa-kanban [(columns)]="…" />`                              |

**How and why:**

- **TreeView turns the tree into a flat list first.** `getTreeNodes` in core gives only the rows you can see, from top to bottom,
  each with its level. Then "next row" is just the next one in the list. Screen readers get the level from `aria-level`.
- **A row with checkboxes inside has no state of its own.** It looks at the rows inside: all ticked, none, or some
  (`getTreeCheckState`). So the two can never disagree.
- **Carousel lets the browser scroll.** The slides are in a box that really scrolls, and CSS (`scroll-snap-type`) makes it stop at
  a slide. So a finger and a trackpad work without any code. JavaScript only adds the arrows, the dots and dragging with a
  mouse.
- **A Carousel that moves by itself needs a pause button.** That is a rule of WCAG, the guidelines for accessible websites. It also
  waits under the mouse, and doesn't start for people who asked for less movement.
- **Kanban doesn't use the drag and drop of the browser.** That doesn't work with a finger. `attachKanban` uses pointer events,
  which are the same for a mouse, a pen and a finger. A finger has to rest a moment first, because moving at once means
  scrolling.
- **While you drag, Kanban shows a "draft".** `getKanbanDraft` makes the columns as they would be after dropping. Your own data
  only changes when you let go, so Escape has nothing to undo. The keyboard uses the same draft.

**Found in a real browser, not by the tests:**

- A Carousel inside something hidden, such as a closed tab, has no width. It thought there was one slide, and forgot where it
  should start. Now it waits until it shows. There is a test for it.

**Also changed:** React tests may take 20 seconds, like the Angular ones (`packages/react/vitest.config.ts`).

**Check:** 893 tests, lint, types and all builds. In a real browser, in React and Angular: every story in light and dark, on a
320 px wide screen and from right to left. Dragging was tried with a mouse, with simulated touch and with the keyboard, not yet on a real phone.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

Look at them yourself:

```powershell
pnpm docs:dev
```

There is one commit per component and one for the docs. You do the push yourself:

```powershell
git push -u origin dev
```

## Step 66. What came out of testing: Carousel, date pickers, tabs, scrollbars, file upload

**Why:** the first real test round of the new components gave a list of wishes. Each one has its own commit.

| What         | How you use it                                                                                                                    |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Carousel     | `autoplay` is on or off, for every kind. `interval` is the time a slide stays, `speed` the time of the move, both in milliseconds |
| Date pickers | Only the presets scroll. They are as high as the calendar                                                                         |
| Tabs         | `variant="square"`, and `radius` for the corners: `none` to `full`, or a number of pixels                                         |
| Scrollbars   | Thin in the whole kit. `--nexa-scrollbar-size` changes them, the class `nexa-scrollbar` gives them to your own box                |
| File upload  | `view`: `list`, `names`, `gallery` or `table`. `preview` opens a file. With `maxFiles` it shows "2 of 5 files"                    |

**How and why:**

- **The browser doesn't let you choose how fast it scrolls.** So the Carousel now moves its slides itself with
  `requestAnimationFrame`: a function that runs just before every picture the screen draws. When you grab a slide, it stops.
- **The date range picker is the date picker with other settings** (`mode="range"`, two months, presets), so it hardly costs any
  extra code.
- **A file preview can start with the focus outside a PDF.** Inside it, the browser's own PDF viewer takes the keys, and Escape
  didn't close the window any more.
- **Demo passwords moved out of the password fields.** GitGuardian looks for a text next to a password field. It can't know that
  `"nexa-ui-kit"` is made up. Now there is a constant with a neutral name. The old text is still in earlier commits, so the old
  alert has to be dismissed in GitGuardian itself. A real password in a commit is another matter: change it at once, because
  removing it from the code is not enough.

## Step 67. Event calendar

**Why:** the Calendar picks a date. This one shows what happens on it: a month, a week, a day or a list.

|                      | React                          | Angular                                |
| -------------------- | ------------------------------ | -------------------------------------- |
| Show events          | `<EventCalendar events={…} />` | `<nexa-event-calendar [events]="…" />` |
| Press an event       | `onEventPress`                 | `pressable` with `(eventPress)`        |
| Press an empty place | `onSlotPress`                  | `selectable` with `(slotPress)`        |
| "Add event" button   | `onAddEvent`                   | `addable` with `(eventAdd)`            |

**How and why:**

- **All the sums are in core** (`packages/core/src/event-calendar`). It says "this event is on line 2 and 3 days wide", or "from 40%
  to 45% of the day, in the second of two columns". React and Angular only draw that.
- **In a month, an event gets the first line that is free on all of its days.** So an event of several days is one long bar.
- **In a day, events that overlap share the width.** A run of events that touch each other is a group. Each one gets the first free
  column, and the whole group has the same number of columns.
- **Times have no time zone** (`"2026-12-23T09:00"`), just like the dates of the Calendar. Otherwise a meeting could jump to
  another day.
- **Container queries make it fit.** The styles look at the width of the calendar, not of the screen. So it also works in a narrow
  column on a big screen. In a small place the month shows bars instead of names.
- **One Tab stop for all days.** The arrow keys go from day to day, and Tab goes to the events of that day only.

**Not in it:** dragging an event to another time.

**Found in a real browser, not by the tests:** pressing an arrow key twice very fast moved only one day in Angular, because the
second key came before the new day was drawn. Now it counts from the chosen day.

**Check:** 920 tests, lint, types and all builds. In a real browser, in React and Angular: every view, on a 360 px wide
screen, plus the month in the dark theme and from right to left, adding events with the mouse, and the arrow keys. Not yet on a real phone.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

Look at it yourself (restart Storybook if it was running, because it doesn't see new style files):

```powershell
pnpm docs:dev
```

```powershell
git push
```

## Step 68. DataTable: only the rows scroll, menus in rows, and a place for the pages

**Why:** in a long table the header scrolled out of view, and so did the pagination. It only stayed with a `maxHeight`, and
nothing told you that.

|                                                     | React                                       | Angular                                  |
| --------------------------------------------------- | ------------------------------------------- | ---------------------------------------- |
| Only the rows scroll, at most as high as the window | `scrollBody`                                | `scrollBody`                             |
| The same, at most as high as the element around it  | `scrollBody="parent"`                       | `scrollBody="parent"`                    |
| Pages above, below or both                          | `paginationPosition="top"`                  | `paginationPosition="top"`               |
| Pages over the full width                           | `paginationAlign="split"`                   | `paginationAlign="split"`                |
| Right-click menu for a row                          | `rowMenu={(row) => <MenuItem>…</MenuItem>}` | `<ng-template nexaTableRowMenu let-row>` |
| Pagination by itself                                | `<Pagination align="split" />`              | `<nexa-pagination align="split" />`      |

**How and why:**

- **`scrollBody` is a choice, not the default.** A box that scrolls inside a page that scrolls is annoying for a short table, and on
  a phone. For a long table it is what you want.
- **It is all CSS.** The table is a flex column of toolbar, rows and pages. Only the part with the rows may get smaller than its
  content (`min-height: 0`), so that is the part that scrolls. The header and totals in it are `position: sticky`.
- **A fixed bar on your page?** Set `--nexa-data-table-inset` to the room it takes, and the table gets that much lower.
- **Tab never goes behind the header.** The browser scrolls to what gets focus, and `scroll-padding` tells it how high the header is.
- **Menus and popovers already lie on top of everything**, because they are moved to `<body>`. So the rows can't cut them off. They
  follow their row, and hide when it scrolls away. The right-click menu now does that too: it remembers its place in the row
  instead of its place on the screen.
- **A right-click is hidden,** so offer the same actions with a "⋯" button. With the keyboard it is Shift+F10. In a text field you
  still get the browser's own menu, with "Paste".
- **"split" also changes the order in the page,** not only the look. So the Tab key still goes from left to right.
- **Fixed on the way (React):** a click in a popover or menu of a row also counted as a click on the row. React passes events on to
  the parent component, even when the element is elsewhere in the page.

**Files:** `data-table` and `pagination` in all four packages, `menu` in React, `utils/floating.ts` in core, and the docs pages of
DataTable and Pagination.

**Check:** the pipeline, and a real browser in React and Angular: scrolling on a wide and a 390 px wide screen, the pagination
places, and opening, following and closing the menus, with the mouse and the keyboard. Not on a real phone.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=2
```

Look at it: in Storybook, DataTable has "Scroll Body", "Scroll In Parent", "Pagination Place" and "Menus And Popovers", and
Pagination has "Split" and "Alignment".

## Step 69. Docs that keep working during a build, and Button group

**Why:** the components page of the docs crashed with "Element type is invalid … got: undefined". It already showed the event
calendar, while `packages/react/dist` was still the build from before it.

**How:** a small Vite plugin in `apps/docs/astro.config.ts`. While you develop, `@nexa-ui/react` and `@nexa-ui/core` now point to
their `src/` folder. So there is no moment without a finished build, and you see a change in the kit at once. The real website
(`pnpm docs:build`) still uses `dist/`, just like the people who install the kit. Angular needs its own compiler, so its examples
still come from `dist/`.

**Good to know:** a brand new page (`.mdx`) in the docs gives an error until the docs server starts again. That is how Astro
works, also without our plugin. Stop `pnpm docs:dev` with Ctrl+C and start it again. The table "All options" is also made at the
start.

**Button group** joins buttons that belong together:

| React                                        | Angular                                                       |
| -------------------------------------------- | ------------------------------------------------------------- |
| `<ButtonGroup variant="secondary"><Button>…` | `<nexa-button-group variant="secondary"><button nexaButton>…` |

- **The group gives its look to the buttons**, so you write `variant`, `color`, `size` and `disabled` once. In React that goes
  through a context, in Angular the button asks for the group around it with `inject`. In core, `getGroupedButtonOptions` decides:
  the button's own choice first, then the group's.
- **It is not a ToggleGroup.** These buttons do something, they don't stay pressed. So each one is its own Tab stop.
- **A split button** is a group with a button and a menu.

**Check:** 925 tests, lint, types and all builds, in a clean copy of the repository. In a real browser, in React and Angular: every
story, on a 300 px wide screen, from right to left and in the dark theme.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

## Step 70. Scrollable rows as a switch in every DataTable story

**Why:** `scrollBody` had a story of its own, so it looked like a separate variant. It is a switch for any table, like `striped`.

**What you see now:** in Storybook, open any DataTable story and turn `scrollBody` on or off in the Controls panel. The docs page has
the same switch in its playground.

**How and why:**

- **Off by default.** A box that scrolls inside a page that scrolls is annoying for a short table. Turn it on for the long ones.
- **Every story follows the controls.** Stories with a table of their own, such as "Row Actions" and "From Server", ignored them.
- **25 rows per page in the stories,** or there was nothing to scroll and the switch seemed broken.
- **Virtual rows always scroll,** also with the switch off. Without a height to scroll in, `virtual` would draw all 10,000 rows after
  all. Now you don't have to think of that.
- **A `caption` stays in view too,** above the header. It used to scroll away.

**What can't be combined:** `scrollBody` works with everything. The two limits from before are still there: `virtual` is off with
details below a row, and a tree isn't grouped.

**Check:** the pipeline, and a script that opens every DataTable story in a real browser, in React and Angular, flips the switch on
and off, scrolls, and looks if the header, totals, pinned columns and pages stay where they are.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=2
```

## Step 71. A complete theming guide

**What:** the page "Theming" on the docs site now covers the whole theme: your own colours, corners and font, the dark theme, a theme
for one part of the page, and a table of every variable with its light and dark value.

**Good to know:**

- **What you set on `:root` counts in the dark theme too.** `:root` and `[data-nexa-theme="dark"]` are equally strong in CSS, so the
  last one wins, and your styles come after the kit's. That is why your dark values need a block of their own, after `:root`.
- **The table writes itself.** `TokenTable.astro` reads `tokens` and `darkTokens` from `@nexa-ui/tokens`, so a new variable shows up
  by itself.

**Check:** the page in light and dark, on a computer and a phone, and each rule about `:root`, dark and one part of the page with the
kit's real CSS in a browser.

```powershell
pnpm docs:dev   # then open http://localhost:4321/docs/theming/
```

## Step 72. Event calendar: examples that show what happens

**Why:** in the "Adding" example nothing seemed to happen, and nobody could tell what "Own Events" was about. Adding did work, but the
new event was only a small line at the top. Pressing an event did nothing at all.

**What changed:**

- **"Add And Edit"** opens a real form. What you save is on the calendar, and you can change or delete it.
- **"Custom Event Look"** (was "Own Events") has a switch, so you can compare your look with the default.
- **"Search In Header"** is a separate example, because it is another idea.
- **One way to add, not two.** There was one thing for the button and another for an empty place, and every app had to handle both.

|        | React                           | Angular                                                          |
| ------ | ------------------------------- | ---------------------------------------------------------------- |
| Before | `onAddEvent` and `onSlotPress`  | `addable` with `(eventAdd)`, and `selectable` with `(slotPress)` |
| Now    | `onAddEvent={({ start }) => …}` | `addable` with `(eventAdd)="add($event.start)"`                  |

`start` is ready to use for the new event: `"2026-12-23T13:30"` between the hours, or `"2026-12-23"` for a whole day. Changing this is
fine now, because the calendar is not on npm yet.

**Who does what:** the calendar shows events and tells where somebody pressed. Your app opens the form and keeps the list of events.

**Check:** the pipeline, and adding, changing and deleting an event in a real browser, in React and Angular.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=2
```

## Step 73. Event calendar: drag an event to another day or time

**Why:** you asked to move an event to another day by dragging. Between the hours of the week and day views, it now also goes to
another time, in steps of 15 minutes.

| React                            | Angular                                           |
| -------------------------------- | ------------------------------------------------- |
| `onEventMove={({ event }) => …}` | `movable` with `(eventMove)="move($event.event)"` |

`event` has its new `start` and `end`. Your app puts it in `events`, in place of the old one. `locked: true` keeps an event where it
is.

**How and why:**

- **The Kanban board and the calendar share one file for dragging**, `packages/core/src/utils/drag.ts`: when a drag starts, the
  picture under the pointer, scrolling near an edge, and Escape. Each component only says what can be dragged and what a place means.
- **Not the browser's own drag and drop,** because that doesn't work with a finger.
- **A finger has to rest for a moment first.** Otherwise you could not scroll the page any more.
- **The keyboard can do it too:** the space bar picks up and drops, the arrow keys move, and Escape puts the event back. The view goes
  along to the next week or month.
- **What you drag is always on the first line of a day,** or it could disappear behind "2 more" while you hold it.

**Found in a real browser:** an event of several days could only be pressed on its first day, because the box of the next day lay on
top of it. Fixed, also for calendars without dragging.

**Not in it:** dragging in the list, making an event longer by dragging its edge, and dragging between "All day" and the hours.

**Check:** the pipeline. In a real browser, in React and Angular: dragging in the month and week views, scrolling at the edge, Escape,
the keyboard, touch on a 360 px wide screen (made by the browser, not a real phone), and a card on the Kanban board.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=2
```

## Step 74. Getting 0.2.0 ready

**What:** everything since 0.1.0 is checked and ready to release: 26 new components, and additions to DataTable, Pagination, Tabs and
DatePicker. This is the first release that GitHub publishes. The steps are in [PUBLISHING.md](PUBLISHING.md).

**Does it break apps on 0.1.0?** Three ways to look:

- **Names:** every export, CSS class and CSS variable of the packages on npm is still there.
- **Old tests on new code:** the tests of 0.1.0 still pass, and its examples still fit the types. One test of the table's inner code
  needed its new version, because it uses made-up elements that don't know the new selectors.
- **An old app:** a React and an Angular app made with 0.1.0 still build and work after the update.

One thing looks different, and it is in the release notes: a DataTable with `virtual` but without `maxHeight` used to draw every row.
Now its rows scroll.

**Why 0.2.0 and not 1.0.0:** a minor version means "new things". Under 1.0.0 it may also change a little how things work.

**The speed test** of the DataTable allowed 2 seconds, and once took 2.1 while everything ran at the same time. Alone it takes 0.07.
A slow computer should not stop a release, so the limit is now 10 seconds. It still catches work that grows much too fast.

**Check:** the pipeline, the release done in a copy of the repo up to the upload, and new React and Angular apps with the
packed files, showing every example of the docs site in a real browser without errors.

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=3
git add docs/BUILD_LOG.md
git commit -m "Build log: getting 0.2.0 ready" -- docs/BUILD_LOG.md
```

## Step 75. 0.2.0 is on npm

**What:** GitHub published 0.2.0 of all four packages on 24 December 2026, the first automatic release.

**What went wrong first:** the upload failed twice with `404 Not Found`. On npm, the trusted publisher said `release.yaml`, but the
file is `release.yml`. So npm didn't recognise GitHub, and answers "not found" to anyone it doesn't recognise. After correcting it,
**Re-run failed jobs** was enough. This is now in step 8b of [PUBLISHING.md](PUBLISHING.md).

**Check:** new React and Angular apps installed 0.2.0 from npm, built, and showed all 136 examples of the docs site without errors.
npm also confirmed the signatures of what was installed:

```powershell
npm audit signatures
```

## Step 76. Theming: a theme from one or two brand colours

**Why:** changing the colours meant choosing ten shades by hand, five for light and five for dark. And you asked what happens when a
brand has two colours. This is batch 1 of the plan after 0.2.0.

**What:**

- **`createTheme({ primary, accent })`** in `@nexa-ui/tokens` makes every shade, for light and dark. `themeToCss` writes the CSS,
  `checkContrast` measures it, and `suggestAccents` finds a second colour.
- **`accent`**, the second brand colour, on 13 components: `color="accent"`. It looks like `primary` until a theme sets it.
- **Five ready-made themes** as CSS files, such as `@nexa-ui/tokens/themes/finance.css`.
- **A theme builder** on the docs site, on its own page.
- **Two buttons in both Storybooks**, for light or dark and for the theme. They work on every story.

**How it works:**

| File in `packages/tokens/src` | What it does                                                |
| ----------------------------- | ----------------------------------------------------------- |
| `color.ts`                    | Colour maths: reading colours, OKLCH, and the WCAG contrast |
| `theme.ts`                    | The recipe for the shades, the CSS, and the contrast checks |
| `themes.ts`                   | The ready-made themes: only a few options each              |
| `../scripts/build-css.ts`     | Also writes `dist/themes/<name>.css`, from the same recipe  |

- **Shades are made in OKLCH, not in HSL.** In HSL, yellow and blue of "50% light" look nothing alike: yellow is far lighter. In
  OKLCH, equal numbers look equally light, so one recipe works for all colours. The maths is about 50 lines, so there is no new
  package to depend on.
- **Your colour stays exactly as it is in the light theme,** because a brand colour is a promise. The dark theme gets a lighter
  version of it, or your own with `dark: { primary }`.
- **Text on a colour is white or almost black,** whichever has a contrast of at least 4.5 to 1. While you point at a button, its
  colour moves away from the text colour, so the text stays readable then too.
- **A light brand colour, such as yellow,** is fine for a button, but hard to see as a line on a white page. The checks say so, and
  `adjust: true` makes it darker. The focus ring is always made easy to see.
- **`accent` is a variable that points at `primary`,** in the light and in the dark theme. So nothing changes until you set it.
- **`--nexa-color-secondary` is still the grey** of quiet buttons. Giving it another meaning would change every app.
- **The colour that an avatar gets from a name** comes from a fixed list without `accent`. Otherwise everybody would get another one.
- **Compact:** the height of fields, rows and bars is multiplied by `--nexa-space-density`, which is 1 by default.

**Why ready-made themes are separate files:** you load only the one you use, and an app that loads none stays the same.

**Check:** the pipeline. A test makes a theme from about 800 colours and measures every text. Then, in a real browser:

- 165 React stories in light and dark, with the styles of 0.2.0 and with the new ones: every picture is the same, apart from the
  added `accent` samples.
- `accent` and the themes in both Storybooks, and the theme builder on a wide and a narrow screen.

When Angular and React were tested at the same time as the builds, 57 test files could not start, because the laptop was too busy. One
task at a time, everything passed:

```powershell
pnpm turbo run build test lint check-types build-storybook --concurrency=1
```

## Step 77. Themes that look different, and a page to compare them

**Why:** you switched themes in Storybook and little changed. The switch worked, but the themes changed only the colours. Most of a
component is white, grey and text, so a new button colour is a small change.

**What I learned from others.** I took ideas, not anybody's look, logo or fonts:

| From                                                                                                                                            | Idea                                                                                | Used in                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [IBM Carbon](https://carbondesignsystem.com/elements/color/overview/)                                                                           | White and grey layers take turns. In dark, each layer is lighter than the one below | A tinted page with white cards, and a dark page that is darker than the cards |
| [Google Material 3](https://material.io/blog/tone-based-surface-color-m3)                                                                       | Tinted surfaces, and fully round buttons                                            | The pages of Ocean, Forest and Sunset, and the buttons of Sunset              |
| [Atlassian](https://atlassian.design/foundations/elevation)                                                                                     | A surface and its shadow belong together                                            | `shadows` is one choice for all sizes                                         |
| [Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows)                                                                                | A shadow in the tint of the page, not in black                                      | Ocean and Sunset                                                              |
| [J.P. Morgan Salt](https://saltdesignsystem.com/salt/themes/index) and [Goldman Sachs](https://design.gs.com/foundation/design-system-concepts) | Density as a setting, few colours                                                   | Finance                                                                       |
| [Vercel Geist](https://vercel.com/geist/introduction)                                                                                           | High contrast                                                                       | Graphite                                                                      |
| [Starbucks](https://creative.starbucks.com/typography)                                                                                          | A serif for the special moments, a sans for the rest                                | The titles of Forest                                                          |
| [Stripe](https://stripe.com/blog/accessible-color-systems)                                                                                      | Colours made in a space that matches the eye                                        | Confirms OKLCH, from Step 76                                                  |

**What:**

- **New options of `createTheme`:** `page`, `borders`, `shadows`, `buttons` and `headingFont`. The five themes use them.
- **`--nexa-color-page`,** the colour behind the cards. It is the same as `--nexa-color-surface` until a theme sets it.
- **Themes, then Compare,** in both Storybooks. **Side By Side** shows the default and the five themes, **Chosen Theme** a whole page.
- **The theme builder** has a control for each new option.

**How it works:**

- **`--nexa-radius-button` has no default.** Button uses `var(--nexa-radius-button, var(--nexa-radius-md))`, so an app that changes only
  `--nexa-radius-md` still changes its buttons.
- **The font of titles is a rule in the theme file only.** In the styles of the components it would win from the `h2` styles of an app.
- **Checkboxes get at most 0.375rem of corner.** Rounder ones look like radio buttons.
- **`checkContrast` also measures text on the page colour,** when a theme sets one.

**Check:** Step 76 has the commands. The styles of 0.2.0 and the new ones still give the same pictures when no theme is loaded.

## Step 78. Themes: components stand out from the page

**Why:** you saw that alerts, code inputs, chips, calendars, badges, avatars and accordions blended with the page of a theme. I measured
it: their soft backgrounds had a contrast of 1.01 to 1.05 with the page. That is as good as the same colour. Without a theme it is 1.10
to 1.23. The cause: the soft colours were chosen for a white page, and the themes got a coloured one.

**What:**

- **The greys are steps now.** Page, card, soft background and grey button each have a contrast of at least 1.2 with the one below.
- **Soft colours are made for the page of the theme.** That goes for success, warning, danger and info too.
- **A line in their own colour** around badges, chips, alerts, avatars and tags, so you see them without pointing at them.
- **Fields, checkboxes, radios and switches have an edge of 3 to 1,** which is what WCAG asks for (1.4.11). "Filled" fields and grey
  buttons get an edge too.
- **Calendar, Accordion and an outlined List get their own background** when they are directly on the page.
- **`checkContrast` measures all of this,** so the tests and the theme builder tell you when a theme goes wrong.

**How it works:** the components got variables that do nothing by default, such as `--nexa-edge-soft: 0%` and
`--nexa-color-panel: transparent`. A theme sets them. So the look without a theme is still the one of 0.2.0.

`theme.ts` starts from the lightness of the default greys and moves in small steps until the contrast is enough. So it also works for a
page colour that somebody picks in the theme builder.

**Check:** a script opened 220 React stories in the default look and the five themes, light and dark, and measured every background and
border against what is behind it. Before, 58 kinds of parts were weaker than 1.25.

## Step 79. Colour first, a border only when you ask for it

**Why:** you liked that components stood out, but not that the lines were always there. You asked for a page that is weaker than the
components, and for borders as an option. Plain cards and Kanban boards still blended with the page, and a badge on an icon only looked
like one piece when you pointed at it.

**What:**

- **The page is the lightest tint.** `createTheme` has a new option `pageOpacity`, from 0 (white) to 1 (exactly your colour). The five
  themes use 0.45. The theme builder has a slider for it, "Strength of the page".
- **Soft colours have a contrast of at least 1.2 with the page,** without any line. Before, badges and alerts had 1.1 and a line.
- **`bordered` is a prop now,** off by default, on Alert, Badge, Chip, ChipGroup, Avatar, AvatarGroup, Accordion and Calendar.
- **Form fields, checkboxes, radios and switches keep their edge,** because WCAG asks for 3 to 1 there. Grey buttons lost theirs.
- **Plain Cards and the columns of a plain Kanban get the panel** that Calendar and Accordion already had.
- **Badge on an icon:** a ghost icon button is bigger than its icon, and you only see its background when you point at it. The badge sat on
  the corner of that invisible background. Now it sits next to the icon.
- **Graphite got a very light grey page,** so white cards stand out there too.

**How it works:**

- **Everything that already is a panel switches the panel off for what is in it,** such as a Card, a Dialog and a Popover. So a Calendar in
  a Card has no extra space around it.
- **`--nexa-color-behind` is the colour of the ring** around badges and stacked avatars: the page, or the card they are in. It was always
  white.
- **`checkContrast` checks white cards on the page too** (at least 1.08), and the soft colours at 1.2. A page that is almost white fails,
  and the theme builder tells you to make it stronger.

**Check:** the same script as in Step 78 measured all stories again, now with `bordered` off.

## Step 80. A docs server that keeps up with the tokens

**Why:** the theme builder crashed on `pnpm docs:dev` with "themeToVariables is not a function". That server had been running since
before the function existed. It keeps the first `packages/tokens/dist` it loaded, also after a new build.

**How:** Step 69 made the docs read React and the core from `src/`. The tokens do that now too, in `apps/docs/astro.config.ts`. The
CSS files of the tokens still come from `dist/`, because a build makes them.

**Good to know:** a change in `astro.config.ts` itself needs a restart. Press Ctrl+C in the terminal of the old server first,
because Astro doesn't start a second one next to it.

**Check:** on a new docs server, a function was added to the tokens and used in the theme builder. The page showed it without a
restart. It also still worked after a new build of the tokens.

## Step 81. The page colour has an opacity

**Why:** you missed the opacity bar in the colour picker of the theme builder. Our ColorPicker has one (`alpha`), but the builder
didn't switch it on. It had a separate slider, "Strength of the page", for the same thing.

**What:**

- **Page has the opacity bar now,** and the slider is gone. The opacity is under the field, and in the
  last two digits of the colour: `#bfe1f673` is 45%.
- **`createTheme` reads the opacity from `page`.** The option `pageOpacity` from Step 79 is gone. It was never on npm.
- **The other colours stay solid.** Text and icons are on them or made from them, and you couldn't tell if those are readable when
  something else shines through.

**How it works:** the page is mixed with white first. Everything else, also the contrast checks, uses the colour that comes out. The CSS
has that solid colour, because nothing should shine through a page. The TypeScript keeps your colour with its opacity.

**Also fixed:** on a strong page, such as bright yellow, a grey button could get the same lightness as the page.

**Check:** the five themes look the same. Rounding moved a few colours of Ocean and Sunset by up to 7 of 255.

## Step 82. Batch 2, the utilities: 35 components

**Why:** these are the small things every app needs, and that you would otherwise write again in every project. The list came from what
Salt, Vercel Geist and Untitled UI have and we didn't, and from what you added to it.

**What:**

| Group             | Components                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| Scrolling         | ScrollToTop, ReadingProgress, InfiniteScroll, StickyBar, Scrollspy, ScrollArea                       |
| Buttons and links | Link, LinkButton, BackButton, CloseButton, MoreButton, FloatingActionButton, CopyButton, StoreButton |
| Small parts       | Kbd, Loader, StatusIndicator, Collapsible, TruncatedText, ShowMore, SkipLink, VisuallyHidden         |
| Time and numbers  | RelativeTime, Countdown, AnimatedNumber                                                              |
| States of an app  | ThemeSwitch, SiteBanner, OfflineBanner, CookieNotice, LoadingOverlay, ErrorPage, Tour                |
| Content           | InlineEdit, Image, FeedbackPrompt                                                                    |

In Angular, LinkButton is `<a nexaButton>`. Back, close and more share one page in Storybook and in the docs, "Utility buttons". There
are no new packages to install.

**How it works:** every component is made in the same order, so you can make another one the same way:

1. `packages/core/src/<name>/<name>.ts`: the options with their defaults, `get…ClassName()`, the ARIA attributes, and an `attach…()`
   function when it has to listen to something. No React, no Angular, no DOM types. Then a line in `packages/core/src/index.ts`.
2. `packages/tokens/src/components/<name>.css`: only `--nexa-*` variables, so every theme works.
3. `packages/react/src/<name>/`: the component, a test and stories. Then a line in `index.ts`.
4. `packages/angular/src/lib/<name>/`: the same. Then a line in `public-api.ts`.
5. `apps/docs`: the text in `src/content/components`, a playground, examples for both, and a picture in `previews.tsx`.

## Step 83. Utilities that scroll

**How it works:**

- **One helper for all of them,** `packages/core/src/utils/scroll.ts`. It knows how to watch the window or one box, so every component
  can take a `container`.
- **Scrolling renders nothing.** The progress goes straight into a CSS variable, `--nexa-progress`. Otherwise React and Angular would
  work through the whole component for every pixel.
- **InfiniteScroll has a mode with a button.** Loading by itself is nice in a feed, but people with a keyboard then never reach the
  footer.
- **ScrollToTop takes the focus along.** The button disappears when you are up. Without this, the next Tab jumped back down.

## Step 84. Utilities for the states of an app

**How it works:**

- **ThemeSwitch** sets `data-nexa-theme`, the attribute our CSS already used. The choice is in `localStorage`. A web page is drawn before
  your app starts, so `getThemeInitScript()` in the core gives a small script for the `<head>`. Without it you see a white flash.
- **CookieNotice only asks and remembers.** Your app has to wait for the answer before it loads statistics or ads. "Accept all" and "Only
  necessary" look the same on purpose, because in Europe saying no must be as easy as saying yes.
- **OfflineBanner** listens to the browser. The browser knows if there is a network, not if your server answers.
- **LoadingOverlay** makes what is under it `inert`, so nobody presses Save twice. It gives the focus back afterwards. It waits a moment
  before it shows, so a fast answer doesn't flash.
- **Tour** puts one box around the target with a very big shadow. That shadow is the dark part of the screen. It uses the same
  positioning as Popover, and stays right while you scroll.

**Good to know:** the StoreButtons are drawn in our own style, they are not the official badges. Apple and Google have rules for theirs.
Galaxy Store and AppGallery have a plain bag as icon.

## Step 85. Checking batch 2

**What the checks found, and what changed:**

- In dark mode the choices in the cookie notice had the colour of the box behind them. They have lines between them now.
- Two texts had a contrast of 4.34. WCAG asks for 4.5.
- An external link had a gap between its arrow and the full stop after it.
- ScrollToTop lost the focus, see Step 83.

**Check:** the tests, plus three scripts with a real browser (Playwright), because the tests can't see colours or layout. They opened all
new stories in the default look and the five themes, light and dark. They tried 20 things with the keyboard and mouse in both frameworks,
such as the focus after a tour. And they opened every new docs page with React and with Angular.

```bash
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

See it yourself:

```bash
pnpm storybook:react
pnpm storybook:angular
pnpm docs:dev
```

Restart a Storybook that was already running. It doesn't see new CSS files.

## Step 86. Half a circle, and a clearer text-only Collapsible

**Why:** you asked for a half circle progress. And in the text-only Collapsible the arrow was right next to the text, not at the end.

**What:**

- **CircularProgress has `shape="half"`.** Everything else works as before: value, colours, own texts, and no value for "busy".
- **Collapsible itself did not change.** Text at the start and arrow at the end was already the default. The story and the docs example
  "Text only" used the option `inline`, which makes the button as wide as its text. They show the default now. `inline` has its own
  story, "Arrow next to the text", because it is useful for a small "show more" in a page.

**How it works:** the half is the same SVG circle, turned so that it starts on the left. The dash of its line is as long as half the
circle and the gap is longer than the rest, so the lower half stays empty. The drawing is cut off just below the middle. A full circle
turns around when there is no value. Half a circle can't, so there a short line travels from one end to the other.

**Check:** the tests, and both stories in a real browser in the default look and the five themes, light and dark.

## Step 87. Batch 3, charts and measures

**What:** Line, Area, Bar, Column, Pie, Donut, Gauge, Activity gauge, Radar, Scatter, Bubble, Heatmap, Waterfall, Candlestick, Bullet and
Box plot. A Workflow graph with boxes and lines. And on the Progress bar, `valuePosition` for a value at the end, below, or in a label that
moves along.

**Why we draw them ourselves:** Recharts only works in React, and Highcharts needs a paid license for most companies. With one drawing in
our own core, React and Angular get the same chart, it follows the theme, and nothing extra has to be downloaded.

**How it works:**

- **A chart is a function in `packages/core/src/chart/`.** It takes your data and the width, and returns a list of what to draw: shapes,
  texts, the points you can visit, the legend and the table. We call that list a scene.
- **React and Angular each have one component that draws any scene:** `ChartFrame` and `NexaChartView`. They also do the details, the
  keyboard, the legend and the table. So a new chart is one new function, and everything else comes for free.
- **Pointing is worked out with numbers.** Each point has an area that belongs to it, often much bigger than what you see. So you don't
  have to hit a dot of 8 pixels.
- **A tap keeps the details open,** until you tap somewhere else. The arrow keys, Home, End, Enter and Escape work too.
- **The axis picks round numbers.** For dates it picks whole days, weeks, months or years.

## Step 88. Eight colours for charts

**What:** `--nexa-color-chart-1` to `-8`, for light and dark.

**How we chose them:** a script measured each colour next to its neighbour, also as people see them who are colour blind, and against the
background (at least 3 to 1). Your theme starts with the colour closest to its main colour and keeps the order, so the neighbours stay
easy to tell apart. With `charts` in `createTheme` you choose your own.

`patterns` adds stripes, dashes and other markers, for who can't go by colour, or for paper.

## Step 89. The Workflow graph

You only say which step comes after which. The core puts the steps in columns, looks for the order with the fewest crossing lines, and
leads long lines around the boxes. A line that goes back, such as "Changes" in an approval, goes below. On screen it is a normal list, so
a screen reader can follow it: "Deploy, Waiting, after Build".

## Step 90. Checking batch 3

**What the checks found, and what changed:**

- The numbers at the ends of the Gauge fell off the bottom of the drawing.
- The Waterfall chart left out every second name when it was narrow. Names go on two rows now.
- A quarter of the Bullet chart was empty, because its axis went on to the next round number.
- The needle of the Gauge had a white hole in the middle.
- An axis said "Sept 26" for September 2026, which looks like a day. It says "Sept" now, and the year stands at January.
- The small charts in the gallery of the docs were tiny. That page has no script, so a chart can't measure its place there. They are drawn
  600px wide now, and zoomed out.
- Every new colour made `createTheme` do more work. It remembers how light a colour is now, and is as fast as before.
- `key` was missing in the tables of options of the charts, because React has a `key` of its own that we leave out.

**Check:** the tests, which also draw every chart in four sizes and look for texts outside the drawing. Then a real browser: all new
stories in both frameworks, and hover, tap, keyboard, legend, table and a narrow screen.

```bash
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

If it says "Failed to start forks worker", the computer was too busy to start a test file. That is not a failed test. Run that package again
with fewer files at a time:

```powershell
$env:VITEST_MAX_WORKERS=3; pnpm --filter @nexa-ui/angular test
```

See it yourself:

```bash
pnpm storybook:react
pnpm storybook:angular
pnpm docs:dev
```

Restart a Storybook that was already running. It doesn't see new CSS files.

## Step 91. Changing the colours of a chart

**What:** you could already give one line or slice a `color`, and a whole theme its `charts`. New are:

- `colors` for one whole chart, in the order of the legend.
- `colorBy` on a series, for a colour by value: red below zero, or one month that stands out.
- `color` on a single row, box, step or point, in the charts that didn't have it yet.

**Why the colours of the theme stay the default:** they are measured, for light and dark and for people who are colour blind. Your own
colour is not. So a colour that is too light or too dark for the background is moved until it has a contrast of 3 to 1.

**How:** CSS does that itself, with `oklch(from … )` and two limits: `--nexa-chart-lightness-min` and `-max`. They are different in light
and dark, so the same colour works in both. A test tries colours from the whole circle in every ready-made theme.

## Step 92. People can choose the colours themselves

**What:** `colorMenu` on any chart. Press a line, a bar, a slice or a name in the legend, choose "Change colour", and our own color picker
opens next to it. The menu also has "Original colour". It is off by default.

**Why it works this way:**

- **The core says what can change.** Every chart has a list of `swatches`: what it is called, which colour it has, and under which name it
  is saved. So the menu is written once, and works in all of them.
- **A tap still shows the details.** On a phone you hold your finger on the chart, or tap a name in the legend.
- **`colorMenu="right-click"`** is for apps where a click already does something.
- **The chart shows the colour while you choose, the app hears about it once,** when you are done. So saving doesn't happen a hundred times
  while somebody drags through the picker.
- **`pickedColors` is plain data,** such as `{ costs: "#b45309" }`. Two charts with the same names can share it.

The menu and the picker are the ones the kit already had. Only the long press is new.

**Check:**

```bash
pnpm --filter @nexa-ui/core test
pnpm --filter @nexa-ui/react test
```

```powershell
$env:VITEST_MAX_WORKERS=3; pnpm --filter @nexa-ui/angular test
```

And in a real browser, in both frameworks: mouse, right-click, keyboard, a finger that taps and holds, a narrow screen, light and dark.

See it yourself in the Storybooks, under Charts, All charts: "Own Colours", "Colour By Value" and "People Choose Colours".

## Step 93. Black charts in the docs, and colours to try there

**What was wrong:** charts were black boxes in `pnpm docs:dev`, while Storybook showed them well. A drawing without styles is black. The
docs server had started before the charts existed, and it kept the `nexa-ui.css` it started with.

**What changed:**

- `pnpm docs:dev` puts the styles together from `packages/tokens/src` now. A new component has its styles at once, and you see a change
  in a CSS file without a build or a restart. The website itself still uses the built file, as an app does.
- Every chart has a color picker in "Try it", one for each line, bar or slice, and a switch for `colorMenu`. Three charts only had a list
  with "primary", "accent" and "success", and the others had nothing.
- The Theme builder has the eight colours of charts, and charts in its preview.

**Check:**

```bash
pnpm --filter @nexa-ui/tokens build
pnpm docs:dev
```

Then change a colour in `packages/tokens/src/components/chart.css`: the page follows by itself.

## Step 94. Batch 4, finance

**What:** 28 components for apps about money, for React and Angular, each with stories, tests and a docs page. They have a group of their
own, Finance, in Storybook and in the docs.

| Part         | Components                                                          |
| ------------ | ------------------------------------------------------------------- |
| Money        | Amount, AmountInput, CurrencyPicker, ExchangeConverter, Flag        |
| Accounts     | AccountCard, BankCard, MaskedNumber, AccountPicker, DescriptionList |
| Transactions | TransactionList, TransactionDetails, StatementTable                 |
| Payments     | TransferForm, PayeePicker, CardFields, AccountNumberInput           |
| Security     | PinPad, TransactionApproval, SessionTimeout                         |
| Compliance   | IdentityCheck, TermsAcceptance, ApprovalTrail                       |
| Insights     | SpendingBreakdown, BudgetBar, LoanCalculator, Sparkline, RateTicker |

**What they don't do:** they are screens only. Nothing is paid, checked or sent. Your app gets the answer of a person and asks its server.
The docs say this at each component where it matters.

**The order we built it in,** and the order to build it again:

1. `packages/core/src/finance/`: everything that calculates or decides, without a screen, with its tests.
2. `packages/tokens/src/components/`: `finance.css`, `bank-card.css` and `flag.css`.
3. `packages/react/src/finance/`, then `packages/angular/src/lib/finance/`, with stories and tests.
4. The docs: a page, a playground and one or two examples per component.

After each change in the core, build it. React and Angular read its types from `dist`:

```bash
pnpm --filter @nexa-ui/core build
```

## Step 95. Money, numbers and flags

- **An amount is written by the browser** (`Intl.NumberFormat`), so every language gets its own order, spaces and decimals. The currency
  decides how many decimals: two for euros, none for yen.
- **We calculate in whole cents.** In JavaScript `0.1 + 0.2` is not `0.3`. A statement or a loan table would be a cent off somewhere.
- **An IBAN has two check digits.** The core moves the first four characters to the end, turns letters into numbers and divides by 97. The
  rest must be 1. So one wrong character is always found. The lengths per country come from https://iban.com/structure.html.
- **A card number has one check digit,** calculated in another way (Luhn). The first digits say which network it is.
- **The cursor stays where it is** while the field moves the spaces. The core counts how many real characters are before the cursor.
- **96 flags are drawn from simple shapes** in the core: stripes, crosses, circles and stars. No pictures to download. Small coats of arms
  are left out. Another country shows its letters, and `src` takes a picture of your own.

## Step 96. Built on what the kit already had

`AmountInput` is a NumberInput, `CurrencyPicker` and `PayeePicker` are a Combobox, `AccountPicker` is a Select, `StatementTable` is a
DataTable, `IdentityCheck` uses FileUpload and the Stepper, `SessionTimeout` is a Dialog, and the insights use the charts of batch 3. So
the keyboard, the screen reader texts and the themes were there already.

**The bank card** has eleven designs. The Untitled UI page gave the idea of many designs in some sizes. The drawing is our own: only CSS, no
pictures. The text becomes black or white by itself, whatever colour you choose. The names Visa and Mastercard are plain text, because their
logos need permission. There is a place for the real one.

**Colours:** each box is `filled` by default, so it stands out from the page in every theme. `bordered` adds a line, and is off by default.

## Step 97. No real codes in the examples

GitGuardian looks for passwords in a repo, and flags them also when they are made up. So there is no PIN or one-time code in any example,
story or test. In the examples every code is right, except one that begins with a zero. That is also how you see what a wrong code looks
like. The card numbers and IBANs are the public test numbers of payment companies.

## Step 98. Checking batch 4

**What the checks found, and what changed:**

- In Angular the PayeePicker had no label, and the names in the ApprovalTrail were too light. A script that lays the pictures of React and
  Angular on top of each other found both.
- In a page from right to left the minus stood behind the amount: "€42.80−". The amount decides its own direction now.
- After a mistake in the TransferForm the focus stayed on the button. It goes to the first field with a mistake now.
- "€1,831.10" was wider than the hole of the ring in the SpendingBreakdown.
- In a grey theme the gradient of a bank card was one flat grey.

**Check:**

```bash
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

If Angular says "Failed to start forks worker", the computer is too busy:

```powershell
$env:VITEST_MAX_WORKERS=3; pnpm --filter @nexa-ui/angular test
```

And in a real browser, in both frameworks: send a transfer, a wrong and a right code, the PIN pad with the keyboard, the terms with only the
keyboard, the identity check with two pictures, the question before signing out, the cursor in the middle of a card number, right to left,
a phone, and the ready-made themes in light and dark.

See it yourself. Restart a Storybook that was already running, because it doesn't see new CSS files:

```bash
pnpm storybook:react
pnpm storybook:angular
pnpm docs:dev
```

## Step 99. Finance, after the first try-out

**Two bugs in BankCard:**

- Choosing a network made the card disappear. The controls listed the places in the list ("0", "1") and not the names ("visa"), because
  `CARD_NETWORKS` became a list later on. The controls are right now, and a card with a network it doesn't know is drawn without a name,
  in place of breaking the page.
- A frozen card disappeared when it was turned around. A CSS `filter` makes an element flat, and a flat card has no back. The filter is on
  the two sides now, and not on the box that turns.
- With all networks to choose from, "American Express" ran over the date. A name of two words takes two lines now.

**New:**

- BankCard: `revealable` puts an eye next to the number. It appears when you point at the number or reach it with the keyboard, and it is
  always there on a touch screen. `revealed` can be controlled from outside.
- BankCard: `secondaryColor` is for the other parts of a design: the end of the gradient, the glow, the waves, the stripe, the band, and a
  line at the bottom of the other designs. What stands on it gets its own black or white.
- `uppercase` decides about K and M, or k and m, in short amounts. It is on Amount (with `compact`), and on AccountCard, BudgetBar and
  SpendingBreakdown (with the new `shortAmounts`). Lists, receipts and forms always show the exact amount.
- CurrencyPicker: `groupBy` is "continent", "letter", "major" or "none". More than ten currencies are grouped by continent by themselves.
  Chrome doesn't know the names of continents, so those are in `groupLabels`, and you can translate them there. AmountInput and ExchangeConverter have `groupCurrencies`.

**Check:**

```bash
pnpm turbo run build test lint check-types build-storybook --concurrency=3
```

## Step 100. Finance, after the second try-out

- **CardFields:** the slash comes right after the second digit of the month. It came with the third digit, so people thought they had to
  type it, and then nothing happened. Typing "/" works too: "5/" becomes "05/". Backspace after the slash takes the digit before it along,
  because the slash alone would come back at once.
- **SpendingBreakdown:** the empty state is in the middle.
- **TransactionDetails and TransactionList:** a payment that failed or was cancelled has no line through the amount any more. The line
  jumped up and down with the small cents, and made the number hard to read. The amount is grey now, with the badge, and the details say
  "No money was moved." For this, Amount has `color="muted"`. `crossed` still exists, and draws one straight line.
- **StatementTable** already was a DataTable, but Angular passed on only half of the options. Now both have all of them: drag, pin and
  resize columns, only the rows scroll, a filter row, totals, groups and selection. The columns have filters: a period, text and amounts.
  `hideFilters` takes them away.

## Step 101. Batch 5: building blocks for apps

**What:** 15 things that almost every app needs: a filter bar, a phone number field, a list you can sort by dragging, panels you can resize, a
cascading select, a mega menu, a notifications panel, a page header, a toolbar, choice cards, helpers for layout and text, a navigation at
the bottom of a phone, a dialog where you type a word to confirm, fields joined to a dropdown or a button, and tags below the field.

**Why:** the kit had the small parts, but every new app still had to build the same larger parts around them.

**The order it was built in.** Every part has one place, so the same order works for your own component:

1. The behaviour in `packages/core/src/<name>/`, with tests. No React and no Angular in here. Export it from `packages/core/src/index.ts`.
2. The styles in `packages/tokens/src/components/<name>.css`, only with `--nexa-…` variables. The build finds new files by itself.
3. The React component in `packages/react/src/<name>/`. Export it from `packages/react/src/index.ts`.
4. The Angular component in `packages/angular/src/lib/<name>/`. Export it from `packages/angular/src/public-api.ts`.
5. A story next to both, with the same story names, so that you can lay them next to each other.
6. A page in `apps/docs/src/content/components/<name>.mdx`, with a playground in `src/playgrounds`, examples in `src/examples/<name>`, and a
   small picture in `src/components/previews.tsx`.

React, Angular and the docs read the built core and styles. So build those first, and again after each change in them:

```bash
pnpm --filter @nexa-ui/core build
pnpm --filter @nexa-ui/tokens build
```

There is a new group "Layout" in the menu of the docs. The groups are in `apps/docs/src/content.config.ts`.

## Step 102. How the 15 work

- **FilterBar** has no filters of its own. It takes the columns and the state of the DataTable, so the two always agree. For another kind of
  list, `filterRows(rows, columns, state)` gives what is left. `filterDisplay="none"` is new on the DataTable: it takes away the filter
  buttons that the table has itself.
- **PhoneInput** gives one value, such as "+31612345678", whatever people type or paste. The cursor stays where it was when the spaces move.
  The rules per country are a short list in the core. They check the length only. Whether a number exists, only a text message can tell.
- **SortableList** uses the dragging of the Kanban board. With the keyboard: Space, the arrow keys, Space. `moveButtons` adds up and down
  buttons, for people who can't drag.
- **Splitter** keeps sizes in percent, so they stay right when the window changes. Smallest and largest sizes can be in pixels as well.
  `storageKey` remembers them in the browser.
- **CascadingSelect** takes the same tree as the TreeSelect. On a phone it shows one level at a time.
- **MegaMenu** is for in a Navbar. In a narrow bar it folds open in place.
- **Toolbar** is one stop for the Tab key. The arrow keys go from button to button. What doesn't fit goes behind a button with three dots.
- **BottomNavigation** keeps room for the line at the bottom of an iPhone.
- **ConfirmDialog**: `action` can return a promise. The dialog waits, and shows the error when it fails.
- **InputGroup** tells the fields inside that they are joined, with a context in React and `INPUT_GROUP` in Angular. That is how one label and
  one error reach all of them. A dropdown list or a dialog is outside the group again, although it is opened from inside.
- **Layout**: Stack, Row, Grid, Container, AspectRatio, Text, Heading and Highlight. In Angular they are directives, so you put them on your
  own element: `<section nexaStack gap="4">`.

**Colours:** these components stand out by colour. `bordered` adds a line, and is off by default.

## Step 103. Checking batch 5

The most useful check: the same story of React and Angular next to each other in one picture. Then a script that clicks, drags and types the
same in both. **What it found, and what changed:**

- A MegaMenu over the whole width was as small as its button. It looked for the nearest `<nav>`, and that is only the list of links. It
  looks for the Navbar first now.
- A PageHeader that has to stay on top scrolled away, and the FilterBar had no space between its rows. The file with the shared box
  (`surface.css`) comes last, so it won from the component. Its layout rules are in `:where()` now. That has no weight, so a component always wins.
- Padding on a panel of the Splitter made the panel wider than its size said.
- The label of ChoiceCards had no space below it in React. A `<legend>` doesn't follow the gap of a flex box.
- With a FilterBar above a DataTable there were two "Clear filters" buttons. That is why `filterDisplay="none"` exists.
- Angular writes comments in empty places, so `:not(:has(> *))` also hid places with only text. `:empty` is the right one.
  - A panel of the Splitter that was closed, and had padding of its own, still showed a strip.
- Three ChoiceCards next to each other were too narrow on a phone. `columns` is the most there can be now: where a column would be narrower
  than 7rem, there are fewer. The grid of the SortableList does the same.
- Tried as well, without finding anything new: dark mode, right to left, and the cursor in the middle of a phone number.

**Check:**

```bash
pnpm turbo run build test lint check-types build-storybook --concurrency=3
pnpm docs:build
```

See it yourself. Restart a Storybook that was already running, because it doesn't see new CSS files:

```bash
pnpm storybook:react
pnpm storybook:angular
pnpm docs:dev
```
