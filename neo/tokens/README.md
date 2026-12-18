# @stuff-by-toby/neo-tokens

The design tokens of the [neo design system](../README.md): colours, depth (the raised and sunk shadows), liquid glass, corners and motion, as CSS variables for light and dark.

```ts
import '@stuff-by-toby/neo-tokens/tokens.css';
```

The theme follows the system. `data-theme="light"` or `data-theme="dark"` on any element overrides it for that part of the page. The components in `@stuff-by-toby/neo-elements`, `-react` and `-angular` need these tokens loaded once.
