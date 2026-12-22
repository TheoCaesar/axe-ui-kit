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

| Package                               | What it is                                                                                                                             | Built with                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`@axe-ui/core`](packages/core)       | Headless component logic, no framework. Popup positioning by Floating UI, table rows by TanStack Table. Unit tested without a browser. | tsdown                                 |
| [`@axe-ui/tokens`](packages/tokens)   | Design tokens as CSS custom properties (light and dark) plus each component's CSS.                                                     | tsdown + a small Node script           |
| [`@axe-ui/react`](packages/react)     | React 19 components.                                                                                                                   | tsdown                                 |
| [`@axe-ui/angular`](packages/angular) | Angular 22 standalone components, in the Angular Package Format.                                                                       | Angular CLI (`@angular/build:library`) |
| `@axe-ui/typescript-config` (private) | Shared `tsconfig` presets.                                                                                                             |                                        |
| `@axe-ui/eslint-config` (private)     | Shared ESLint rules.                                                                                                                   |                                        |

Because all behaviour lives in the core, a fix there reaches both frameworks. If a component ever needs to go
fully native in one framework, its wrapper can stop using the core without affecting the other.

## Components

| Component  | React                                                                                                                                                                   | Angular                                                                                                                                                  | Highlights                                                                                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Button     | `Button`                                                                                                                                                                | `button[axeButton]`                                                                                                                                      | 4 variants, 3 sizes, loading, full width                                                                                                                                       |
| Input      | `Input`                                                                                                                                                                 | `axe-input` (ControlValueAccessor)                                                                                                                       | outline/filled/underline, label, helper/error text, prefix/suffix, clearable, counter, loading, readonly                                                                       |
| Checkbox   | `Checkbox`                                                                                                                                                              | `axe-checkbox` (ControlValueAccessor)                                                                                                                    | indeterminate, solid/outline, label position, helper/error text, readonly, select-all helper                                                                                   |
| Dialog     | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`                                             | `axe-dialog` + `axeDialogTrigger`, `axeDialogTitle`, `axeDialogDescription`, `axeDialogBody`, `axeDialogFooter`, `axeDialogClose`                        | modal/non-modal, alertdialog, 5 sizes, focus trap, scroll lock, Escape/backdrop close, nested dialogs, inside/outside scrolling                                                |
| Tabs       | `Tabs`, `TabsList`, `TabsTrigger`, `TabsPanel`                                                                                                                          | `axe-tabs` + `axeTabList`, `button[axeTab]`, `axeTabPanel`                                                                                               | line/enclosed/pills, horizontal/vertical, automatic/manual activation, RTL, disabled tabs                                                                                      |
| Switch     | `Switch`                                                                                                                                                                | `axe-switch` (ControlValueAccessor)                                                                                                                      | 3 sizes, 3 colours, thumb icons, loading, label position, helper/error text, readonly, Enter/Space toggle                                                                      |
| Radio      | `RadioGroup`, `Radio`                                                                                                                                                   | `axe-radio-group` (ControlValueAccessor) + `axe-radio`                                                                                                   | solid/outline, 3 sizes, vertical/horizontal, per-option description, group label, helper/error text, readonly                                                                  |
| Textarea   | `Textarea`                                                                                                                                                              | `axe-textarea` (ControlValueAccessor)                                                                                                                    | outline/filled/underline, 3 sizes, auto-resize between `rows` and `maxRows`, resize control, counter, helper/error text                                                        |
| Badge      | `Badge`, `BadgeAnchor`                                                                                                                                                  | `[axeBadge]`, `axe-badge-anchor`                                                                                                                         | solid/subtle/outline, 6 colours, 3 sizes, count or dot on a corner, `max` ("99+"), hide at zero, screen-reader label                                                           |
| Alert      | `Alert`, `AlertIcon`                                                                                                                                                    | `axe-alert` + `axeAlertIcon`, `axeAlertAction`                                                                                                           | 5 statuses, subtle/solid/outline/accent, title, replaceable icons, actions, closable, alert/status live-region role                                                            |
| Avatar     | `Avatar`, `AvatarGroup`                                                                                                                                                 | `axe-avatar`, `axe-avatar-group` + `axeAvatarFallback`                                                                                                   | image with initials/icon fallback, 5 sizes, circle/square, colour per name, presence status, groups with `max` and "+N"                                                        |
| Spinner    | `Spinner`                                                                                                                                                               | `axe-spinner`                                                                                                                                            | 5 sizes, 7 colours (incl. `current`), thickness, speed, live-region label or decorative                                                                                        |
| Progress   | `Progress`, `CircularProgress`                                                                                                                                          | `axe-progress`, `axe-circular-progress`                                                                                                                  | linear and circular, determinate/indeterminate, min/max, label and value, custom value text, stripes, buffer bar                                                               |
| Skeleton   | `Skeleton`                                                                                                                                                              | `axe-skeleton`                                                                                                                                           | text/circular/rectangular/rounded, pulse/wave, multi-line paragraphs, wraps content to take its size, `loading` switch                                                         |
| Tooltip    | `Tooltip`                                                                                                                                                               | `[axeTooltip]`                                                                                                                                           | hover/focus/long press, 12 placements, arrow, delays, rich content, description or label                                                                                       |
| Popover    | `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`, `PopoverBody`, `PopoverClose`                                     | `axe-popover` + `axePopoverTrigger`, `axePopoverTitle`, `axePopoverDescription`, `axePopoverBody`, `axePopoverClose`                                     | 12 placements, 4 sizes, arrow, modal/non-modal, hover cards, custom anchor, trigger width, works inside dialogs                                                                |
| Menu       | `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup`, `MenuSeparator`, `MenuSub…`, `ContextMenuTrigger` | `axe-menu` + `axeMenuTrigger`, `axeContextMenuTrigger`, `axeMenuItem`, `axeMenuCheckboxItem`, `axeMenuRadioItem`, `axe-menu-group`, `axe-menu-separator` | submenus, context menu, checkbox/radio items, icons, shortcuts, links, typeahead, 2 sizes                                                                                      |
| Drawer     | `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter`, `DrawerClose`                                             | `axe-drawer` + `axeDrawerTrigger`, `axeDrawerTitle`, `axeDrawerDescription`, `axeDrawerBody`, `axeDrawerFooter`, `axeDrawerClose`                        | any edge, 6 sizes, exit animation, swipe to close, drag handle, modal/non-modal                                                                                                |
| Toast      | `Toaster` + `toast.success(…)`                                                                                                                                          | `axe-toaster` + `inject(AxeToast).success(…)`                                                                                                            | 4 statuses and loading, surface/subtle/solid, 6 placements, actions, promises, progress bar, queue, swipe, pause on hover                                                      |
| Accordion  | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                                    | `axe-accordion` + `axe-accordion-item`, `axeAccordionIcon`, `axeAccordionHeading`, `axeAccordionChevron`                                                 | single/multiple, 4 variants, 3 sizes, descriptions, icons, chevron on either side, always-one-open, animated height                                                            |
| Pagination | `Pagination`                                                                                                                                                            | `axe-pagination`                                                                                                                                         | 3 variants, 3 sizes, first/last, compact, real links, rows per page, range text, go to page, translatable                                                                      |
| Stepper    | `Stepper`, `StepperList`, `Step`, `StepperPanel`, `StepperNext`, `StepperPrevious`                                                                                      | `axe-stepper` + `axeStepperList`, `axeStep`, `axeStepIcon`, `axeStepperPanel`, `axeStepperNext`, `axeStepperPrevious`                                    | horizontal/vertical, solid/outline/dot, optional/error/loading steps, clickable steps, panels that keep their input                                                            |
| Select     | `Select`                                                                                                                                                                | `axe-select` (ControlValueAccessor) + `axeOption`, `axeSelectValue`                                                                                      | single/multiple, groups, descriptions, typeahead, clearable, loading, custom rendering, the variants and sizes of Input                                                        |
| Combobox   | `Combobox`                                                                                                                                                              | `axe-combobox` (ControlValueAccessor) + `axeOption`                                                                                                      | search without accents, keywords, chips, creating options, options from a server, limit for long lists                                                                         |
| Slider     | `Slider`                                                                                                                                                                | `axe-slider` (ControlValueAccessor)                                                                                                                      | one or more thumbs, steps, marks, minimum distance, vertical, reversed, value bubble, 3 sizes, colours, touch                                                                  |
| Calendar   | `Calendar`                                                                                                                                                              | `axe-calendar` (ControlValueAccessor) + `axeCalendarDay`                                                                                                 | one date, several or a period, months side by side, limits, disabled days, week numbers, any language, custom days                                                             |
| DatePicker | `DatePicker`                                                                                                                                                            | `axe-date-picker` (ControlValueAccessor) + `axeCalendarDay`                                                                                              | typing or picking, presets, clearable, date formats, everything Calendar has, the variants and sizes of Input                                                                  |
| DataTable  | `DataTable`                                                                                                                                                             | `axe-data-table` + `axeTableCell`, `axeTableHeader`, `axeTableFooter`, `axeTableDetail`, `axeTableToolbar`, `axeTableBulkActions`, `axeTableEmpty`       | sorting, search, filters, pages, selecting, details, trees, grouping with totals, resizing, moving, pinning and hiding columns, only the rows in view, CSV export, server data |

React form components work controlled (`value` + `onValueChange`) and uncontrolled (`defaultValue`). Angular form
components work with `[formControl]`, `formControlName`, `[(ngModel)]` and plain `[(value)]`/`[(checked)]`.
Keyboard behaviour follows the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/). Every option is
shown in Storybook (`pnpm storybook:react`, `pnpm storybook:angular`).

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
