# @nexa-ui/angular

Accessible Angular 22 components: buttons, form fields, dialogs, menus, date pickers, a data table and more.

```sh
npm install @nexa-ui/angular @nexa-ui/tokens
```

Add the styles once, in `src/styles.css`:

```css
@import "@nexa-ui/tokens/nexa-ui.css";
```

```ts
import { NexaButton } from "@nexa-ui/angular";

@Component({
  imports: [NexaButton],
  template: `<button nexaButton variant="secondary">Save</button>`,
})
export class Toolbar {}
```

Dark theme: put `data-nexa-theme="dark"` on `<html>` or any container.

All components and options: [the repository](https://github.com/TheoCaesar/axe-ui-kit#components).

## License

MIT
