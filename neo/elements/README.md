# @stuff-by-toby/neo-elements

The [neo design system](../README.md) as web components, written with Lit. They work in any framework or without one: neomorphic controls, form elements, pickers, dashboard charts and widgets, and smart home devices, with menus and popups in liquid glass. Every form element takes part in a normal `<form>`.

```ts
import '@stuff-by-toby/neo-tokens/tokens.css';
import '@stuff-by-toby/neo-elements';
```

```html
<neo-switch name="night" checked>Night mode</neo-switch>
```

Each tag can also be loaded on its own, such as `@stuff-by-toby/neo-elements/switch.js`. `custom-elements.json` describes every element, its properties, events and slots. For React and Angular use `@stuff-by-toby/neo-react` or `@stuff-by-toby/neo-angular`, which are generated from this package.
