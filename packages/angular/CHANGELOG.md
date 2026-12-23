# @nexa-ui/angular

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
