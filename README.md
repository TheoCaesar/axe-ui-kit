# nexa-ui

A component library for **React** and **Angular**, built from one shared, framework-free core.

## How it fits together

```
   @nexa-ui/core    (logic: options, class names, ARIA, behaviour)
   @nexa-ui/tokens  (look: CSS variables + component CSS)
          │                         │
          ├─────────────┬───────────┘
          ▼             ▼
   @nexa-ui/react   @nexa-ui/angular   (thin wrappers, one per framework)
```

| Package                                | What it is                                                                                                                             | Built with                             |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| [`@nexa-ui/core`](packages/core)       | Headless component logic, no framework. Popup positioning by Floating UI, table rows by TanStack Table. Unit tested without a browser. | tsdown                                 |
| [`@nexa-ui/tokens`](packages/tokens)   | Design tokens as CSS custom properties (light and dark) plus each component's CSS.                                                     | tsdown + a small Node script           |
| [`@nexa-ui/react`](packages/react)     | React 19 components.                                                                                                                   | tsdown                                 |
| [`@nexa-ui/angular`](packages/angular) | Angular 22 standalone components, in the Angular Package Format.                                                                       | Angular CLI (`@angular/build:library`) |
| `@nexa-ui/typescript-config` (private) | Shared `tsconfig` presets.                                                                                                             |                                        |
| `@nexa-ui/eslint-config` (private)     | Shared ESLint rules.                                                                                                                   |                                        |

Because all behaviour lives in the core, a fix there reaches both frameworks. If a component ever needs to go
fully native in one framework, its wrapper can stop using the core without affecting the other.

## Components

| Component  | React                                                                                                                                                                   | Angular                                                                                                                                                                              | Highlights                                                                                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Button     | `Button`                                                                                                                                                                | `button[nexaButton]`                                                                                                                                                                 | 4 variants, 5 colours, 3 sizes, icon only, loading, full width                                                                                                                 |
| Input      | `Input`                                                                                                                                                                 | `nexa-input` (ControlValueAccessor)                                                                                                                                                  | outline/filled/underline, label, helper/error text, prefix/suffix, clearable, counter, loading, readonly                                                                       |
| Checkbox   | `Checkbox`                                                                                                                                                              | `nexa-checkbox` (ControlValueAccessor)                                                                                                                                               | indeterminate, solid/outline, label position, helper/error text, readonly, select-all helper                                                                                   |
| Dialog     | `Dialog`, `DialogTrigger`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`                                             | `nexa-dialog` + `nexaDialogTrigger`, `nexaDialogTitle`, `nexaDialogDescription`, `nexaDialogBody`, `nexaDialogFooter`, `nexaDialogClose`                                             | modal/non-modal, alertdialog, 5 sizes, focus trap, scroll lock, Escape/backdrop close, nested dialogs, inside/outside scrolling                                                |
| Tabs       | `Tabs`, `TabsList`, `TabsTrigger`, `TabsPanel`                                                                                                                          | `nexa-tabs` + `nexaTabList`, `button[nexaTab]`, `nexaTabPanel`                                                                                                                       | line/enclosed/pills, horizontal/vertical, automatic/manual activation, RTL, disabled tabs                                                                                      |
| Switch     | `Switch`                                                                                                                                                                | `nexa-switch` (ControlValueAccessor)                                                                                                                                                 | 3 sizes, 3 colours, thumb icons, loading, label position, helper/error text, readonly, Enter/Space toggle                                                                      |
| Radio      | `RadioGroup`, `Radio`                                                                                                                                                   | `nexa-radio-group` (ControlValueAccessor) + `nexa-radio`                                                                                                                             | solid/outline, 3 sizes, vertical/horizontal, per-option description, group label, helper/error text, readonly                                                                  |
| Textarea   | `Textarea`                                                                                                                                                              | `nexa-textarea` (ControlValueAccessor)                                                                                                                                               | outline/filled/underline, 3 sizes, auto-resize between `rows` and `maxRows`, resize control, counter, helper/error text                                                        |
| Badge      | `Badge`, `BadgeAnchor`                                                                                                                                                  | `[nexaBadge]`, `nexa-badge-anchor`                                                                                                                                                   | solid/subtle/outline, 6 colours, 3 sizes, count or dot on a corner, `max` ("99+"), hide at zero, screen-reader label                                                           |
| Alert      | `Alert`, `AlertIcon`                                                                                                                                                    | `nexa-alert` + `nexaAlertIcon`, `nexaAlertAction`                                                                                                                                    | 5 statuses, subtle/solid/outline/accent, title, replaceable icons, actions, closable, alert/status live-region role                                                            |
| Avatar     | `Avatar`, `AvatarGroup`                                                                                                                                                 | `nexa-avatar`, `nexa-avatar-group` + `nexaAvatarFallback`                                                                                                                            | image with initials/icon fallback, 5 sizes, circle/square, colour per name, presence status, groups with `max` and "+N"                                                        |
| Spinner    | `Spinner`                                                                                                                                                               | `nexa-spinner`                                                                                                                                                                       | 5 sizes, 7 colours (incl. `current`), thickness, speed, live-region label or decorative                                                                                        |
| Progress   | `Progress`, `CircularProgress`                                                                                                                                          | `nexa-progress`, `nexa-circular-progress`                                                                                                                                            | linear and circular, determinate/indeterminate, min/max, label and value, custom value text, stripes, buffer bar                                                               |
| Skeleton   | `Skeleton`                                                                                                                                                              | `nexa-skeleton`                                                                                                                                                                      | text/circular/rectangular/rounded, pulse/wave, multi-line paragraphs, wraps content to take its size, `loading` switch                                                         |
| Tooltip    | `Tooltip`                                                                                                                                                               | `[nexaTooltip]`                                                                                                                                                                      | hover/focus/long press, 12 placements, arrow, delays, rich content, description or label                                                                                       |
| Popover    | `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverTitle`, `PopoverDescription`, `PopoverBody`, `PopoverClose`                                     | `nexa-popover` + `nexaPopoverTrigger`, `nexaPopoverTitle`, `nexaPopoverDescription`, `nexaPopoverBody`, `nexaPopoverClose`                                                           | 12 placements, 4 sizes, arrow, modal/non-modal, hover cards, custom anchor, trigger width, works inside dialogs                                                                |
| Menu       | `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `MenuGroup`, `MenuSeparator`, `MenuSub…`, `ContextMenuTrigger` | `nexa-menu` + `nexaMenuTrigger`, `nexaContextMenuTrigger`, `nexaMenuItem`, `nexaMenuCheckboxItem`, `nexaMenuRadioItem`, `nexa-menu-group`, `nexa-menu-separator`                     | submenus, context menu, checkbox/radio items, icons, shortcuts, links, typeahead, 2 sizes                                                                                      |
| Drawer     | `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `DrawerBody`, `DrawerFooter`, `DrawerClose`                                             | `nexa-drawer` + `nexaDrawerTrigger`, `nexaDrawerTitle`, `nexaDrawerDescription`, `nexaDrawerBody`, `nexaDrawerFooter`, `nexaDrawerClose`                                             | any edge, 6 sizes, exit animation, swipe to close, drag handle, modal/non-modal                                                                                                |
| Toast      | `Toaster` + `toast.success(…)`                                                                                                                                          | `nexa-toaster` + `inject(NexaToast).success(…)`                                                                                                                                      | 4 statuses and loading, surface/subtle/solid, 6 placements, actions, promises, progress bar, queue, swipe, pause on hover                                                      |
| Accordion  | `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`                                                                                                    | `nexa-accordion` + `nexa-accordion-item`, `nexaAccordionIcon`, `nexaAccordionHeading`, `nexaAccordionChevron`                                                                        | single/multiple, 4 variants, 3 sizes, descriptions, icons, chevron on either side, always-one-open, animated height                                                            |
| Pagination | `Pagination`                                                                                                                                                            | `nexa-pagination`                                                                                                                                                                    | 3 variants, 3 sizes, first/last, compact, real links, rows per page, range text, go to page, translatable                                                                      |
| Stepper    | `Stepper`, `StepperList`, `Step`, `StepperPanel`, `StepperNext`, `StepperPrevious`                                                                                      | `nexa-stepper` + `nexaStepperList`, `nexaStep`, `nexaStepIcon`, `nexaStepperPanel`, `nexaStepperNext`, `nexaStepperPrevious`                                                         | horizontal/vertical, solid/outline/dot, optional/error/loading steps, clickable steps, panels that keep their input                                                            |
| Select     | `Select`                                                                                                                                                                | `nexa-select` (ControlValueAccessor) + `nexaOption`, `nexaSelectValue`                                                                                                               | single/multiple, groups, descriptions, typeahead, clearable, loading, custom rendering, the variants and sizes of Input                                                        |
| Combobox   | `Combobox`                                                                                                                                                              | `nexa-combobox` (ControlValueAccessor) + `nexaOption`                                                                                                                                | search without accents, keywords, chips, creating options, options from a server, limit for long lists                                                                         |
| Slider     | `Slider`                                                                                                                                                                | `nexa-slider` (ControlValueAccessor)                                                                                                                                                 | one or more thumbs, steps, marks, minimum distance, vertical, reversed, value bubble, 3 sizes, colours, touch                                                                  |
| Calendar   | `Calendar`                                                                                                                                                              | `nexa-calendar` (ControlValueAccessor) + `nexaCalendarDay`                                                                                                                           | one date, several or a period, months side by side, limits, disabled days, week numbers, any language, custom days                                                             |
| DatePicker | `DatePicker`                                                                                                                                                            | `nexa-date-picker` (ControlValueAccessor) + `nexaCalendarDay`                                                                                                                        | typing or picking, presets, clearable, date formats, everything Calendar has, the variants and sizes of Input                                                                  |
| DataTable  | `DataTable`                                                                                                                                                             | `nexa-data-table` + `nexaTableCell`, `nexaTableHeader`, `nexaTableFooter`, `nexaTableDetail`, `nexaTableToolbar`, `nexaTableBulkActions`, `nexaTableEmpty`                           | sorting, search, filters, pages, selecting, details, trees, grouping with totals, resizing, moving, pinning and hiding columns, only the rows in view, CSV export, server data |
| Card       | `Card`, `CardMedia`, `CardHeader`, `CardTitle`, `CardDescription`, `CardBody`, `CardFooter`, `CardLink`                                                                 | `nexa-card` + `nexa-card-media`, `nexa-card-header`, `nexa-card-body`, `nexa-card-footer`, `nexaCardTitle`, `nexaCardDescription`, `nexaCardStart`, `nexaCardAction`, `nexaCardLink` | 4 variants, 3 sizes, media on any side, dividers, the whole card clickable with other buttons in it, selectable                                                                |
| Divider    | `Divider`                                                                                                                                                               | `nexa-divider` + `nexaDividerLabel`                                                                                                                                                  | horizontal/vertical, solid/dashed/dotted, 3 thicknesses, label in 3 places, spacing, inset, decorative                                                                         |
| Chip       | `Chip`, `ChipGroup`                                                                                                                                                     | `nexa-chip`, `nexa-chip-group` + `nexaChipStart`                                                                                                                                     | label, button, link, filter or removable tag, 3 variants, 6 colours, 3 sizes, one or several choices, focus kept after removing                                                |
| List       | `List`, `ListItem`, `ListGroup`                                                                                                                                         | `ul[nexaList]`, `li[nexaListItem]`, `nexa-list-group` + `nexaListStart`, `nexaListEnd`, `nexaListAction`                                                                             | rows as buttons or links, second line, selected row, actions per row, groups that close, bullets/numbers/ticks                                                                 |
| EmptyState | `EmptyState`                                                                                                                                                            | `nexa-empty-state` + `nexaEmptyStateIcon`, `nexaEmptyStateAction`                                                                                                                    | 5 kinds with an icon, 4 variants, 3 sizes, actions, heading level, announced to screen readers on request                                                                      |
| Stat       | `Stat`, `StatGroup`                                                                                                                                                     | `nexa-stat`, `nexa-stat-group` + `nexaStatIcon`, `nexaStatChart`                                                                                                                     | numbers per language, unit, change with arrow, less can be better, icon, chart, loading, groups in as many columns as fit                                                      |
| Timeline   | `Timeline`, `TimelineItem`                                                                                                                                              | `ol[nexaTimeline]`, `li[nexaTimelineItem]` + `nexaTimelineIcon`                                                                                                                      | vertical/horizontal, 3 sides, time inline or opposite, 3 variants, 6 colours, icons, dashed lines, loading                                                                     |

React form components work controlled (`value` + `onValueChange`) and uncontrolled (`defaultValue`). Angular form
components work with `[formControl]`, `formControlName`, `[(ngModel)]` and plain `[(value)]`/`[(checked)]`.
Keyboard behaviour follows the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/). Every option is
shown on the [docs site](https://theocaesar.github.io/axe-ui-kit/) (on your computer: `pnpm docs:dev`) and in Storybook (`pnpm storybook:react`, `pnpm storybook:angular`).

## Using the packages in an app

React (19):

```powershell
npm install @nexa-ui/react @nexa-ui/tokens
```

```tsx
import "@nexa-ui/tokens/nexa-ui.css"; // once, at the app root
import { Button } from "@nexa-ui/react";

<Button variant="secondary" onClick={save}>
  Save
</Button>;
```

Angular (22):

```powershell
npm install @nexa-ui/angular @nexa-ui/tokens
```

```ts
// angular.json → "styles": ["node_modules/@nexa-ui/tokens/dist/nexa-ui.css", ...]
//   or in styles.css: @import "@nexa-ui/tokens/nexa-ui.css";
import { NexaButton } from "@nexa-ui/angular";

@Component({
  imports: [NexaButton],
  template: `<button nexaButton variant="secondary" (click)="save()">Save</button>`,
})
export class Toolbar {}
```

Dark theme: put `data-nexa-theme="dark"` on `<html>` (or any container).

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
| `pnpm docs:dev`          | The docs site on http://localhost:4321                      |
| `pnpm format`            | Prettier on the whole repo                                  |
| `pnpm changeset`         | Record a change for the next release                        |

Run a task for one package with a filter, e.g. `pnpm turbo run test --filter=@nexa-ui/react`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a component and release, and
[docs/BUILD_LOG.md](docs/BUILD_LOG.md) for a step-by-step record of how this repo was built (so you can rebuild
it from scratch).

[docs/PUBLISHING.md](docs/PUBLISHING.md) explains, step by step, how the packages get onto npm.
[docs/HOSTING.md](docs/HOSTING.md) does the same for the docs site.

## License

[MIT](LICENSE): anyone may use, change and share it, as long as the licence text stays with it.
