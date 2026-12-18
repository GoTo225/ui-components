# neo

A neomorphism component library. Every component is a web component; the React and Angular versions are thin wrappers generated from it.

| Package | What it is |
| --- | --- |
| `packages/tokens` (`neo-tokens`) | Colours, depth, corners and motion as CSS variables |
| `packages/core` (`neo-core`) | The components, written with Lit |
| `packages/react` (`neo-react`) | React 18 and 19 |
| `packages/angular` (`neo-angular`) | Angular 20 and newer, with forms support |
| `storybook/react`, `storybook/angular` | All components to try out, with their properties, events and slots |
| `examples/web` | The components without any framework: a test page, `dashboard.html`, `home.html`, `form.html`, `pickers.html` and `choices.html` |

## Design rule

What is attached to the page is neomorphic. What floats above it, such as a menu, is always liquid glass.

## Work on it

Needs Node 24 and pnpm 10.

```sh
pnpm install
pnpm build       # packages, Storybooks and the example page
pnpm storybook   # React on http://localhost:6006, which lists the Angular stories from port 6007 too
pnpm dev         # the pages in examples/web, without a framework
pnpm test        # run "pnpm build" first; "pnpm exec playwright install" once
```

To add a component:

1. Write it in `packages/core/src`, with `@element`, `@slot` and `@fires` in its comment, and export it from `index.ts`.
2. If it has a value that can be bound both ways, add it to `MODELS` in `scripts/generate.mjs`.
3. Run `pnpm build:packages`. This writes the React and Angular wrappers. Do not edit those by hand.
4. Add a story in both Storybooks. The tests pick it up.

## Use it

Load the tokens once. The design uses the Manrope font, which the app has to provide; without it the system font is used.

```html
<link rel="stylesheet" href="neo-tokens/tokens.css">
<script type="module">import 'neo-core';</script>

<neo-switch name="night" checked>Night mode</neo-switch>
```

```tsx
import 'neo-tokens/tokens.css';
import { NeoSwitch } from 'neo-react';

<NeoSwitch checked={night} onChange={(event) => setNight(event.target.checked)}>Night mode</NeoSwitch>
```

```ts
import { NeoSwitch } from 'neo-angular';

@Component({
  imports: [NeoSwitch, FormsModule],
  template: `<neo-switch [(ngModel)]="night">Night mode</neo-switch>`,
})
```

The words the components say themselves are English. Numbers follow the `lang` of the page. Change the words once, before anything renders:

```ts
import { setTexts } from 'neo-core'; // or neo-react, neo-angular

setTexts({ on: 'An', off: 'Aus', brightness: 'Helligkeit' });
```

Components with several controls, such as `neo-thermostat`, say in `event.detail` which property changed: `{ property: 'target', value: 21.5 }`.

The theme follows the system. `data-theme="light"` or `data-theme="dark"` on any element overrides it for that part of the page.
