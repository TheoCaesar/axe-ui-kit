# @nexa-ui/angular

## 0.3.0

### Minor Changes

- 09e0155: Add a second brand colour, `accent`: `color="accent"` on Avatar, Badge, Button, Chip, EventCalendar, Kanban, Progress, Rating, Slider,
  Spinner, Switch, Timeline and ToggleGroup. It looks like `primary` until a theme sets it.
- 826706b: Building blocks for apps:

  - Fields: PhoneInput, CascadingSelect, ChoiceCards, InputGroup.
  - Lists: FilterBar, SortableList, NotificationsPanel.
  - Around the page: PageHeader, Toolbar, MegaMenu, BottomNavigation, Splitter.
  - ConfirmDialog, where you type a word before something is deleted.
  - Layout and text: Stack, Row, Grid, Container, AspectRatio, Text, Heading, Highlight.

  TagsInput can show its tags below the field with `tagsPosition="below"`.

  DataTable has `filterDisplay="none"`, for when a FilterBar does the filtering.

  Input, Select, Combobox and Button join together by themselves inside an InputGroup.

- d2912e9: New prop `bordered` on Alert, Badge, Chip, ChipGroup, Avatar, AvatarGroup, Accordion and Calendar: a thin line, for a place where the
  colour alone is not enough. It is off by default. A BadgeAnchor around a ghost icon button now puts the badge next to the icon, not on
  the invisible corner of the button.
- b292187: Charts and measures, drawn by nexa-ui itself:

  - Everyday charts: LineChart, AreaChart, BarChart, ColumnChart, PieChart, DonutChart.
  - Measures: Gauge, ActivityGauge, and `valuePosition` on Progress, for a value at the end, below, or in a label that moves along.
  - Advanced charts: RadarChart, ScatterChart, BubbleChart, Heatmap, WaterfallChart, CandlestickChart, BulletChart, BoxPlot.
  - WorkflowGraph: steps as boxes joined by lines.

  Every chart has details on hover, tap and keyboard, a legend, optional patterns, and its values as a table. Themes have eight chart
  colours, `--nexa-color-chart-1` to `-8`. `createTheme` takes your own with `charts`.

  Change the colours of one chart with `colors`, of one value with `colorBy` on its series, or let people choose with `colorMenu`: a menu on
  the chart with our own color picker and a way back. `pickedColors` is what they chose, so you can save it.

- 0e96994: 28 components for apps about money:

  - Money: Amount, AmountInput, CurrencyPicker, ExchangeConverter, Flag.
  - Accounts: AccountCard, BankCard, MaskedNumber, AccountPicker, DescriptionList.
  - Transactions: TransactionList, TransactionDetails, StatementTable.
  - Payments: TransferForm, PayeePicker, CardFields, AccountNumberInput.
  - Security: PinPad, TransactionApproval, SessionTimeout.
  - Compliance: IdentityCheck, TermsAcceptance, ApprovalTrail.
  - Insights: SpendingBreakdown, BudgetBar, LoanCalculator, Sparkline, RateTicker.

  BankCard has a second colour and an eye that shows the number, short amounts can have K or k, and long currency lists are in groups.

  StatementTable has every option of the DataTable, with filters on a period and on amounts.

  These are screens only. Your app and your server do the real payments and checks. `@nexa-ui/core` has the parts without a screen too, such
  as `formatMoney`, `getIbanProblem` and `calculateLoan`.

- af3f3e5: CircularProgress can be half a circle: `shape="half"`. It has the same colours, values and texts as the circle.
- b0efe16: New components, the utilities:

  - Scrolling: ScrollToTop, ReadingProgress, InfiniteScroll, StickyBar, Scrollspy, ScrollArea.
  - Small parts: Link, LinkButton (Angular: `<a nexaButton>`), BackButton, CloseButton, MoreButton, FloatingActionButton, CopyButton,
    StoreButton, Kbd, Loader, StatusIndicator, Collapsible, TruncatedText, ShowMore, SkipLink, VisuallyHidden.
  - Time and numbers: RelativeTime, Countdown, AnimatedNumber.
  - States of an app: ThemeSwitch, SiteBanner, OfflineBanner, CookieNotice, LoadingOverlay, ErrorPage, Tour.
  - Content: InlineEdit, Image, FeedbackPrompt.

  React also has the hooks `useTheme` and `useOnline`. Angular has `injectTheme` and `injectOnline`.

### Patch Changes

- Updated dependencies [09e0155]
- Updated dependencies [826706b]
- Updated dependencies [d2912e9]
- Updated dependencies [b292187]
- Updated dependencies [09e0155]
- Updated dependencies [0e96994]
- Updated dependencies [af3f3e5]
- Updated dependencies [b0efe16]
  - @nexa-ui/core@0.3.0
  - @nexa-ui/tokens@0.3.0

## 0.2.0

### Minor Changes

- b2742f5: Add Breadcrumb: the way back up, with drawn or own separators, icons, hidden pages in a menu or in place, wrapping, cutting off or
  scrolling, and structured data for search engines.
- a7242d7: Add ButtonGroup: buttons joined into one, or side by side, that share their look and size. Also good for a split button.
- 33fb177: Add Card: a box with media, header, body and footer, in four variants and three sizes, with dividers, media next to the
  text, and a link or button that makes the whole card clickable while other buttons in it keep working.
- b58e1fe: Add Carousel: slides to scroll through with arrows, dots, a finger, the keyboard or the mouse, several in view, fading, up and
  down, and moving by itself with a pause button, at your own pace (`interval` and `speed`).
- ef3a64d: Add Chip (also known as a tag) and ChipGroup: a label, button, link, on/off filter or removable tag, in three variants,
  six colours and three sizes. A group lets people choose one or several, and keeps keyboard focus when a chip is removed.
- 69939f6: Add CodeInput: boxes for one-time codes, PINs and vouchers, with pasting, groups, hidden characters and a signal when complete.
- cb7ab3d: Add ColorPicker: a square, hue and opacity bars, ready-made colours, an eyedropper and typing in hex, RGB or HSL. ColorPanel is the panel on
  its own.
- 68e8806: Add CommandPalette: search for actions and pages with Ctrl+K, with ranking, groups, icons, shortcuts, links, lists inside lists and
  searching on a server. CommandMenu is the list without the dialog.
- 2237025: Add DateRangePicker: two fields, two months and ready-made periods. DatePicker also takes the names of those periods in `presets`.
- d179e48: Add Divider: a horizontal or vertical line, solid, dashed or dotted, in three thicknesses, with an optional label, space
  around it and an inset.
- 5340379: Add EmptyState: says why there is nothing to see and what to do about it, with an icon for five situations, four variants,
  three sizes, buttons, and an option to have it read out when it appears.
- 61ebe7d: Add EventCalendar: appointments in a month, a week, a day or a list, with whole days, overlapping events, a line for the
  current time and a button to add events. Events can be dragged to another day, and in the week and day views to another time,
  with a mouse, a finger or the keyboard (`onEventMove` in React, `movable` and `(eventMove)` in Angular). `onAddEvent` and
  `(eventAdd)` tell where a new event starts, and `locked` keeps an event in its place.
- 9e73957: Add FileUpload: choose or drop files, with checks on kind, size and number, pictures, progress and errors per file. Show
  them as a list, only names, a gallery or a table, and open them with `preview`.
- 926a799: Add FormField: a label, hint and error around any control, linked for screen readers, with several controls under one label and (in Angular)
  a text for each kind of validation error.
- b58e1fe: Add Kanban: columns with cards to drag with the mouse, a finger or the keyboard, with limits, your own rules and cards, and
  columns that move too.
- 3eaafa7: Add List: rows with an icon, a second line and buttons, that can be links or buttons themselves, with a selected row,
  headings that can close their rows, dividers, boxes, and bullets, numbers or ticks.
- 6542c15: Add Navbar: the bar at the top, with five looks, links behind a button when it is narrow, a "Skip to content" link, and sticking,
  hiding or a shadow while scrolling.
- 5bf414d: Add NumberInput: typing and stepping numbers, with limits, big steps, currencies, percentages and units per language, and buttons stacked,
  on both sides or hidden.
- e69b9d1: Add Rating: stars or your own icons, whole or half, with names, clearing, and any part filled when read-only.
- e5cee5e: Add Sidebar: navigation next to the page, with groups, rows inside rows, four looks, a strip of icons with tips, and sliding over the
  page on a narrow layout.
- a18b5c4: Add Stat and StatGroup: a number written for the reader's language, with a unit, an icon, a small chart, a loading state and
  how much it changed. `goodWhen="down"` turns the colours around for things like costs.
- 5cba066: Add TagsInput: several words in one field, with pasting lists, checks, limits, reasons for refused tags and full keyboard use.
- 6614ca7: Add TimePicker: type a time or pick it from columns or one list, with steps, limits, seconds and 12 or 24 hours per language.
- 0770965: Add Timeline: events in order, vertical or horizontal, with the text on either side or alternating, the time above the title
  or across the line, icons, colours, dashed lines and a spinner for what is happening now.
- 5d6a21c: Add ToggleGroup: buttons that stay pressed, one or several, in three looks, with one Tab stop and arrow keys. Toggle is one button on its
  own.
- b58e1fe: Add TreeView: rows inside rows, with one or several selected, checkboxes that follow what is inside, search, icons, rows
  fetched from a server and all keys of a tree.
- 93de4ed: DataTable: `scrollBody` lets only the rows scroll, `paginationPosition` and `paginationAlign` say where the pages go, and rows
  can have a right-click menu (`rowMenu` in React, `nexaTableRowMenu` in Angular). In React, a click in a popover or menu of a
  row no longer counts as a click on the row. A `caption` now stays in view with the header.

  **What changes for your tables:** `virtual` without a `maxHeight` used to draw every row after all. Now the table is at most as
  high as the window and its rows scroll.

- 140ded7: Pagination: `align` puts the parts at the start, center or end, or at both ends with "split".
- 6cb2342: Tabs: a "square" variant, and `radius` to set the rounding of the corners yourself.

### Patch Changes

- 140ded7: DatePicker: a long list of `presets` scrolls by itself, so the calendar stays in view. On phones the presets are one row above it,
  and every month shows its name.
- Updated dependencies [b2742f5]
- Updated dependencies [a7242d7]
- Updated dependencies [33fb177]
- Updated dependencies [b58e1fe]
- Updated dependencies [ef3a64d]
- Updated dependencies [69939f6]
- Updated dependencies [cb7ab3d]
- Updated dependencies [68e8806]
- Updated dependencies [2237025]
- Updated dependencies [d179e48]
- Updated dependencies [5340379]
- Updated dependencies [61ebe7d]
- Updated dependencies [9e73957]
- Updated dependencies [926a799]
- Updated dependencies [b58e1fe]
- Updated dependencies [3eaafa7]
- Updated dependencies [6542c15]
- Updated dependencies [5bf414d]
- Updated dependencies [e69b9d1]
- Updated dependencies [e5cee5e]
- Updated dependencies [a18b5c4]
- Updated dependencies [5cba066]
- Updated dependencies [6614ca7]
- Updated dependencies [0770965]
- Updated dependencies [5d6a21c]
- Updated dependencies [b58e1fe]
- Updated dependencies [93de4ed]
- Updated dependencies [140ded7]
- Updated dependencies [140ded7]
- Updated dependencies [6cb2342]
- Updated dependencies [99313f2]
  - @nexa-ui/core@0.2.0
  - @nexa-ui/tokens@0.2.0

## 0.1.0

### Minor Changes

- b94fd2e: Add Accordion: headings that open and close their content, one or several at a time, in four variants and three sizes,
  with descriptions, icons, disabled items, a movable chevron, arrow-key navigation and an animated height.
- e3a8e3d: Add Alert: info/success/warning/danger/neutral statuses, subtle/solid/outline/accent variants, title, status icons
  (replaceable or hidden), an actions slot, a close button with controlled or uncontrolled visibility, and the right
  live-region role by default (`alert` for danger and warning, `status` otherwise, or `none`).
- f940ed6: Add Avatar and AvatarGroup: image with initials and icon fallbacks (shown while loading and on error), five sizes,
  circle or square, a stable colour per name, presence status (online/away/busy/offline) included in the accessible
  name, custom fallback content, and overlapping groups with `max` and a "+N" surplus avatar.
- 4ab5d02: Add Badge (a status label: solid/subtle/outline, six colours, three sizes, pill shape) and BadgeAnchor (a count or
  dot on a corner of other content: four placements, rectangular/circular overlap, `max` capping such as "99+",
  hide-at-zero or `showZero`, `invisible` with a scale animation, and a screen-reader `label`).
- 6d48ae1: Add Checkbox: checked/unchecked/indeterminate, solid and outline variants, three sizes, label before or after,
  helper and error text, disabled/readonly/required/invalid states, and a `getGroupCheckedState` helper for
  "select all" checkboxes. React supports controlled and uncontrolled use; Angular implements ControlValueAccessor.
- 2fbd399: Add Combobox: a text field that searches its options, ignoring accents and matching keywords, with one value or
  several as chips, creating new options, options loaded from a server, a limit for long lists, and form support.
- ccdca87: Add DataTable: sorting on one or more columns, search, filters per column (text, options, numbers, dates), pages,
  selecting rows, details below a row, trees, grouping with totals, columns to resize, move, pin and hide, a sticky header,
  drawing only the rows in view, CSV export, buttons (also icons) per row and for the selected rows, loading, empty and error states, and support for a server that does the work.
- d34a6a0: Add DatePicker, a text field to type or pick a date, several dates or a period, and Calendar, the same calendar
  without the field. With limits, disabled days, presets, any language, week numbers and form support. Popover can now
  name elements outside it that may be pressed without closing it (`insideRefs` in React, `insideElements` in Angular).
- e22c61b: Add Dialog: modal and non-modal, dialog and alertdialog roles, five sizes, center/top placement, inside/outside
  scrolling, focus trap, initial focus and focus return, scroll lock, Escape and backdrop close (each can be turned
  off), nested dialogs, and a close button. Core also exports the focus and scroll-lock helpers.
- 91f695d: Add Drawer: a dialog on any edge of the screen with six sizes, enter and exit animations, swipe to close, a drag
  handle and a non-modal mode. It shares focus trap, scroll lock and `closeAll` with Dialog.
- 6904ab6: Add Input: outline/filled/underline variants, three sizes, label, helper and error text, prefix and suffix slots,
  clear button (and Escape to clear), loading spinner, character counter, disabled/readonly/required/invalid states.
  React supports controlled and uncontrolled use; Angular implements ControlValueAccessor.
- 32c231f: Add Menu: items with icons and shortcuts, links, groups, checkbox and radio items, nested submenus, a right-click
  context menu, typeahead and full keyboard support.
- 9f7056c: Add Pagination: page buttons with "…" gaps, first/last and previous/next, three variants and sizes, a compact form,
  real links, and the parts of a table footer: rows per page, "11–20 of 97" and a go-to-page field.
- c050cee: Add Popover: a panel next to its trigger with 12 placements, four sizes, arrow, close button, custom anchor, trigger
  width, modal mode, hover mode for preview cards, and title/description/body parts. Works inside dialogs.
- ddc7f53: Add RadioGroup and Radio: native radios sharing a `name` (arrow keys, Tab to the checked radio and form submission
  come from the browser), solid/outline variants, three sizes, vertical or horizontal layout, label before or after,
  a description per option, group label, helper and error text, disabled (group or single option), readonly,
  required and invalid states. React supports controlled and uncontrolled use; Angular supports `[(value)]` and forms
  (ControlValueAccessor).
- 2fbd399: Add Select: choose one or several options from a list, with groups, descriptions, disabled options, typeahead,
  a clear button, loading and empty states, custom rendering, form support, and the looks and sizes of Input.
- 2986bfb: Add Skeleton: text, circular, rectangular and rounded shapes, pulse, wave or no animation, width and height (a circle
  given one side stays round), multi-line paragraphs with a shorter last line, wrapping real content to take its size,
  and a `loading` switch that shows the content once it has arrived. Hidden from screen readers; respects reduced motion.
- e7666d8: Add Slider: one or more thumbs, steps and marks, a minimum distance, horizontal or vertical, reversed or from any
  starting point, a value bubble, 3 sizes and several colours, keyboard, mouse and touch, and form support.
- b07b66c: Add Spinner (five sizes, seven colours including `current`, three thicknesses and speeds, a screen-reader label or
  decorative) and Progress, linear and circular: determinate and indeterminate, min/max, three sizes, six colours,
  visible label and value, custom value text, and for the linear bar stripes, moving stripes and a buffer bar.
- a2c4a79: Add Stepper: progress through numbered steps, horizontal or vertical, in three variants and sizes, with optional,
  error, loading and disabled steps, clickable steps, panels that keep what was typed, and Next/Back buttons.
- 79aac6b: Add Switch: a native checkbox with `role="switch"`, three sizes, primary/success/danger colours, label before or
  after, check/cross icons in the thumb, loading spinner, helper and error text, disabled, readonly, required and
  invalid states, Enter and Space to toggle. React supports controlled and uncontrolled use; Angular supports
  `[(checked)]` and forms (ControlValueAccessor). Tokens gain warning/info colours and "-subtle"/"-text" status colours.
- 113cc32: Add Tabs: line/enclosed/pills variants, three sizes, horizontal and vertical orientation, automatic and manual
  activation, fitted width, disabled tabs, looping arrow keys, Home/End, and right-to-left support. React supports
  controlled and uncontrolled use; Angular supports `[(value)]`.
- 8d25238: Add Textarea: outline/filled/underline variants, three sizes, label, helper and error text, character counter,
  resize handle control (none/vertical/horizontal/both), auto-resize between `rows` and `maxRows`, disabled, readonly,
  required, invalid and full width. React supports controlled and uncontrolled use; Angular supports `[(value)]` and
  forms (ControlValueAccessor).
- ec8958f: Add Toast: show messages from code with statuses, three variants, six placements, actions, promise and loading
  toasts, a time-left bar, swipe to dismiss, a limit with a queue, and timers that pause on hover and focus.
- d77260d: Add Tooltip: opens on hover, keyboard focus and long press, 12 placements with flip and shift, inverse/surface
  variants, two sizes, arrow, delays, rich content, and use as a description or as the accessible name.
- 838e461: Button: `color` (primary, success, warning, danger, info) for the primary, secondary and ghost variants, `iconOnly` for a
  square button, and icons that grow with the text. Menu items can also be green (`success`) or amber (`warning`).
- f5afa78: Dialog: opt-in `closeAll` closes a nested dialog together with the dialogs it is nested in (React
  `<DialogClose closeAll>` and `useDialog().closeAll()`, Angular `nexaDialogClose closeAll` and `dialog.closeAll()`).
  Focus returns to the trigger of the outermost dialog.
- 32c89a0: Add a password field: React `PasswordInput` and Angular `<nexa-password-input>` with a show/hide toggle, an optional
  live requirements checklist (default or custom rules, announced politely to screen readers) and an optional strength
  meter. Core adds `passwordRules`, `evaluatePasswordRules`, `getPasswordStrength` and related helpers; Angular adds
  `passwordRulesValidator`. `<nexa-input>` gains `ariaDescribedBy`, `spellcheck` and `autocapitalize` inputs.
- 8f9c5f4: Tabs: icons (before, after, above or below the label, or icon-only) and badges with counts capped at "99+".
  React: `icon`, `badge` and `badgeMax` on `TabsTrigger`, `iconPosition` on `Tabs`. Angular: `nexaTabIcon`,
  `nexaTabBadge` (`[count]`, `[max]` or projected text), `iconOnly` on `nexaTab`, `iconPosition` on `nexa-tabs`.

### Patch Changes

- Updated dependencies [b94fd2e]
- Updated dependencies [e3a8e3d]
- Updated dependencies [f940ed6]
- Updated dependencies [4ab5d02]
- Updated dependencies [6d48ae1]
- Updated dependencies [2fbd399]
- Updated dependencies [ccdca87]
- Updated dependencies [d34a6a0]
- Updated dependencies [e22c61b]
- Updated dependencies [91f695d]
- Updated dependencies [6904ab6]
- Updated dependencies [32c231f]
- Updated dependencies [9f7056c]
- Updated dependencies [c050cee]
- Updated dependencies [ddc7f53]
- Updated dependencies [2fbd399]
- Updated dependencies [2986bfb]
- Updated dependencies [e7666d8]
- Updated dependencies [b07b66c]
- Updated dependencies [a2c4a79]
- Updated dependencies [79aac6b]
- Updated dependencies [113cc32]
- Updated dependencies [8d25238]
- Updated dependencies [ec8958f]
- Updated dependencies [d77260d]
- Updated dependencies [838e461]
- Updated dependencies [a064581]
- Updated dependencies [32c89a0]
- Updated dependencies [8f9c5f4]
  - @nexa-ui/core@0.1.0
  - @nexa-ui/tokens@0.1.0
