# @stuff-by-toby/neo-angular

Angular 20+ components for the [neo design system](../README.md). They are thin standalone wrappers, generated from the web components in `@stuff-by-toby/neo-elements`, and work with `ngModel` and reactive forms.

```ts
import { NeoSwitch } from '@stuff-by-toby/neo-angular';

@Component({
  imports: [NeoSwitch, FormsModule],
  template: `<neo-switch [(ngModel)]="night">Night mode</neo-switch>`,
})
```

Add `@stuff-by-toby/neo-tokens/tokens.css` to `styles` in `angular.json`. Do not edit `src`: `pnpm neo:build` writes it from `neo/elements`.
