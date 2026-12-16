---
"@axe-ui/tokens": patch
---

Fix an empty scrollbar in dialogs: component styles now set `box-sizing: border-box` themselves, so the checkbox
box no longer grows 4px past its slot (which overflowed the dialog body by 1px), and full-width buttons and
dialogs no longer overflow on small screens. The dialog body also keeps a little room for focus rings.
