---
"@axe-ui/core": minor
"@axe-ui/tokens": minor
"@axe-ui/react": minor
"@axe-ui/angular": minor
---

Add a password field: React `PasswordInput` and Angular `<axe-password-input>` with a show/hide toggle, an optional
live requirements checklist (default or custom rules, announced politely to screen readers) and an optional strength
meter. Core adds `passwordRules`, `evaluatePasswordRules`, `getPasswordStrength` and related helpers; Angular adds
`passwordRulesValidator`. `<axe-input>` gains `ariaDescribedBy`, `spellcheck` and `autocapitalize` inputs.
