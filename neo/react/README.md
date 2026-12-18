# @stuff-by-toby/neo-react

React 18 and 19 components for the [neo design system](../README.md). They are thin wrappers, generated from the web components in `@stuff-by-toby/neo-elements`, with typed properties and `on…` events.

```tsx
import '@stuff-by-toby/neo-tokens/tokens.css';
import { NeoSwitch } from '@stuff-by-toby/neo-react';

<NeoSwitch checked={night} onChange={(event) => setNight(event.target.checked)}>Night mode</NeoSwitch>
```

Do not edit `src`: `pnpm neo:build` writes it from `neo/elements`.
