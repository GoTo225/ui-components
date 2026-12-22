# neo

A neomorphism design system. Every component is a web component; the React and Angular versions are thin wrappers generated from it, so all three behave the same.

## Design rule

What is attached to the page is neomorphic: it is moulded out of the surface. What floats above it, such as a menu, a popup or a dialog, is always liquid glass.

## Packages

| Folder | Package | What it is |
| --- | --- | --- |
| `tokens` | [`@stuff-by-toby/neo-tokens`](tokens/README.md) | Colours, depth, corners and motion as CSS variables, for light and dark |
| `elements` | [`@stuff-by-toby/neo-elements`](elements/README.md) | The components as web components, written with Lit. Works with any framework or none |
| `react` | [`@stuff-by-toby/neo-react`](react/README.md) | React 18 and 19 |
| `angular` | [`@stuff-by-toby/neo-angular`](angular/README.md) | Angular 20 and newer, with forms support |

Not published, only for working on neo:

| Folder | Package | What it is |
| --- | --- | --- |
| `storybook-react` | `@stuff-by-toby/neo-storybook-react` | All components to try out in React, with their properties, events and slots. It also lists the Angular stories |
| `storybook-angular` | `@stuff-by-toby/neo-storybook-angular` | The same for Angular |
| `storybook-shared` | `@stuff-by-toby/neo-storybook-shared` | Example data, page styles and the property descriptions both Storybooks use |
| `examples` | `@stuff-by-toby/neo-examples` | The components without any framework. `index.html` is the showcase that goes on GitHub Pages, `basics.html` the page the tests start from, and there is a page for each group: `dashboard.html`, `home.html`, `form.html`, `pickers.html`, `choices.html`, `layout.html`, `overlays.html`, `navigation.html` and `data.html` |
| `tests` | | One Playwright suite, run against the example pages and both Storybooks in Chromium, Firefox and WebKit |
| `scripts` | | `generate.mjs`, which writes the React and Angular wrappers |

## Work on it

Run these from the root of the workspace. Needs Node 24 and pnpm 10.

```sh
pnpm install
pnpm neo:build       # the four libraries; this also writes the React and Angular wrappers
pnpm neo:storybook   # React on http://localhost:6006, which lists the Angular stories from port 6007 too
pnpm neo:dev         # the example pages, without a framework
pnpm build           # everything, Storybooks and example pages included; needed before the tests
pnpm neo:test        # "pnpm exec playwright install" once before the first run
```

To add a component:

1. Write it in `elements/src`, with `@element`, `@slot` and `@fires` in its comment, and export it from `index.ts`. Add `./dist/<name>.js` to `sideEffects` in `elements/package.json`.
2. If it has a value that can be bound both ways, add it to `MODELS` in `scripts/generate.mjs`.
3. Run `pnpm neo:build`. This writes the React and Angular wrappers. Do not edit those by hand.
4. Add a story in both Storybooks. The tests pick it up.

## Use it

Load the tokens once. The design uses the Manrope font, which the app has to provide; without it the system font is used.

Without a framework, with a bundler such as Vite:

```ts
import '@stuff-by-toby/neo-tokens/tokens.css';
import '@stuff-by-toby/neo-elements';
```

```html
<neo-switch name="night" checked>Night mode</neo-switch>
```

React:

```tsx
import '@stuff-by-toby/neo-tokens/tokens.css';
import { NeoSwitch } from '@stuff-by-toby/neo-react';

<NeoSwitch checked={night} onChange={(event) => setNight(event.target.checked)}>Night mode</NeoSwitch>
```

Angular, with the tokens added to `styles` in `angular.json`:

```ts
import { NeoSwitch } from '@stuff-by-toby/neo-angular';

@Component({
  imports: [NeoSwitch, FormsModule],
  template: `<neo-switch [(ngModel)]="night">Night mode</neo-switch>`,
})
```

The words the components say themselves are English. Numbers follow the `lang` of the page. Change the words once, before anything renders:

```ts
import { setTexts } from '@stuff-by-toby/neo-elements'; // or @stuff-by-toby/neo-react, @stuff-by-toby/neo-angular

setTexts({ on: 'An', off: 'Aus', brightness: 'Helligkeit' });
```

Components with several controls, such as `neo-thermostat`, say in `event.detail` which property changed: `{ property: 'target', value: 21.5 }`.

The theme follows the system. `data-theme="light"` or `data-theme="dark"` on any element overrides it for that part of the page.
