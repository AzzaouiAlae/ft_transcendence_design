# The visual demo

| File | What it is |
|---|---|
| `playground.html` | the Foundations page (sections 01–17). Open it in a browser |
| `home.html` | the home page design: the page, its parts, and the CSS for each Angular file |
| `theme.css` | the theme, copied from `client/src/styles.css`. Both pages import it |
| `playground.src.css`, `home.src.css` | the styles of each page, written like the project (`@apply`) |
| `playground.css`, `home.css` | **generated**. Don't edit them |
| `build.mjs` | turns each `*.src.css` into its `.css`, and copies the CSS regions of `home.src.css` into the code blocks of `home.html` |

The same pages are online as an artifact (there, `index.html` is
`playground.html`): https://claude.ai/artifact/Kac9fN2iv7X8mdiQqB7qhw

## Open it

```bash
xdg-open AI-md-files/how-to-design-with-style/examples/playground.html
xdg-open AI-md-files/how-to-design-with-style/examples/home.html
```

- Add `?dark` to the address to open a page in dark mode
  (`playground.html?dark`). `home.html` also takes `?ar` (Arabic) and
  `?parts` (the numbered parts).
- The "orange / blue / purple" buttons change `--color-primary` while the
  page runs. That's section 01: one token, every orange thing changes.
- It works offline. Only the fonts come from Google Fonts. Without
  internet the pages use your system font.

## Change it

The pages use the project's own Tailwind (4.3, from `client/node_modules`).
After you change a page or its `.src.css`, rebuild from the project root:

```bash
node AI-md-files/how-to-design-with-style/examples/build.mjs        # both
node AI-md-files/how-to-design-with-style/examples/build.mjs home   # one
```

Tailwind reads the page and writes only the classes it finds there, like
`ng build` does for the app.

If you change a color in `client/src/styles.css`, copy it into
`theme.css` too, then rebuild. The demo doesn't read the app's file.

## Demo-only parts

These are in the demo but **not** in the app:

- `--color-warning` and `--color-on-warning`: the example from
  [16-adding-a-new-color.md](../16-adding-a-new-color.md)
- a `.light` class: the light values again, so section 10 can show a
  light panel inside the dark page
- `.btn`, `.btn-filled`, `.demo-*`: the pages' own layout. The real
  button is in [03-BUTTON.md](../../03-BUTTON.md)
- in `home.src.css`, `sm:` `md:` `lg:` `xl:` read the width of the closest
  `@container/page` frame, not the window. That's how the phone frame
  shows the phone layout. In the app you write the same classes, and they
  read the window.
- in `home.html`, the product photos are drawings (`<symbol id="art-…">`).
