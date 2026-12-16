---
"@axe-ui/react": minor
"@axe-ui/angular": minor
---

Dialog: opt-in `closeAll` closes a nested dialog together with the dialogs it is nested in (React
`<DialogClose closeAll>` and `useDialog().closeAll()`, Angular `axeDialogClose closeAll` and `dialog.closeAll()`).
Focus returns to the trigger of the outermost dialog.
