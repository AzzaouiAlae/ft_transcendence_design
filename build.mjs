// Builds playground.css, home.css, profile.css, auth.css and errors.css from their *.src.css files with the project's
// own Tailwind (client/node_modules). Run from anywhere:
//   node AI-md-files/how-to-design-with-style/examples/build.mjs           (all of them)
//   node AI-md-files/how-to-design-with-style/examples/build.mjs profile   (one)
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const client = path.resolve(here, "../../../client");
const require = createRequire(path.join(client, "package.json"));

const postcss = require("postcss");
const tailwind = require("@tailwindcss/postcss");

// This folder has no node_modules, so point the import at the client's Tailwind.
const tailwindIndex = path.join(client, "node_modules/tailwindcss/index.css");

const pages = process.argv.length > 2 ? process.argv.slice(2) : ["docs", "playground", "home", "shop", "profile", "auth", "errors", "product", "product-form", "orders", "checkout", "messages", "seller-profile", "admin", "about", "notifications", "following"];

for (const page of pages) {
  const from = path.join(here, `${page}.src.css`);
  const to = path.join(here, `${page}.css`);
  const source = (await readFile(from, "utf8")).replace('@import "tailwindcss"', `@import "${tailwindIndex}"`);
  const result = await postcss([tailwind({ base: here })]).process(source, { from, to });
  await writeFile(to, result.css);
  console.log(`Wrote ${path.relative(process.cwd(), to)}`);
}

// profile.html draws its icons from a sprite: every "#i-name" it uses becomes a <symbol> made from
// icons/name.svg (i-dark-mode → dark_mode.svg). The symbols go between the two sprite comments.
async function writeSprite(html) {
  const names = [...new Set([...html.matchAll(/href="#i-([a-z0-9-]+)"/g)].map(([, name]) => name))].sort();
  const symbols = [];
  for (const name of names) {
    const svg = await readFile(path.join(here, "icons", `${name.replaceAll("-", "_")}.svg`), "utf8");
    const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
    const body = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>")).trim();
    symbols.push(`      <symbol id="i-${name}" viewBox="${viewBox}">${body}</symbol>`);
  }
  return html.replace(
    /(<!-- sprite:start -->)[\s\S]*?(<!-- sprite:end -->)/,
    (_, start, end) => `${start}\n${symbols.join("\n")}\n      ${end}`,
  );
}

// Each page's HTML shows parts of its *.src.css in code blocks: copy each
// "/* #region name */ … /* #endregion */" into <code data-region="name">.
// The Foundations also show the account page's components, so they read profile.src.css too.
const regionSources = { playground: ["playground", "profile"], notifications: ["notifications", "profile"], following: ["following", "profile"] };

for (const page of pages) {
  const htmlPath = path.join(here, `${page}.html`);
  // docs.css (the frame of every page) has no page of its own
  let html = await readFile(htmlPath, "utf8").catch(() => null);
  if (html === null) continue;
  if (html.includes("<!-- sprite:start -->")) html = await writeSprite(html);

  for (const source of regionSources[page] ?? [page]) {
    const css = await readFile(path.join(here, `${source}.src.css`), "utf8");
    for (const [, name, body] of css.matchAll(/\/\* #region (\S+) \*\/\n([\s\S]*?)\n\s*\/\* #endregion \*\//g)) {
      const lines = body.split("\n");
      const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length));
      const code = lines.map((line) => line.slice(indent)).join("\n");
      const escaped = code.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
      const block = new RegExp(`(<code data-region="${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">)[\\s\\S]*?(</code>)`, "g");
      html = html.replace(block, (_, open, close) => open + escaped + close);
    }
  }

  await writeFile(htmlPath, html);
  console.log(`Updated the code blocks in ${path.relative(process.cwd(), htmlPath)}`);
}
