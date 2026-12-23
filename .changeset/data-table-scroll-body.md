---
"@nexa-ui/core": minor
"@nexa-ui/tokens": minor
"@nexa-ui/react": minor
"@nexa-ui/angular": minor
---

DataTable: `scrollBody` lets only the rows scroll, `paginationPosition` and `paginationAlign` say where the pages go, and rows
can have a right-click menu (`rowMenu` in React, `nexaTableRowMenu` in Angular). In React, a click in a popover or menu of a
row no longer counts as a click on the row. A `caption` now stays in view with the header.

**What changes for your tables:** `virtual` without a `maxHeight` used to draw every row after all. Now the table is at most as
high as the window and its rows scroll.
