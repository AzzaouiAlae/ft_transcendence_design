// The design system's frame (docs.css): two buttons open and close the pages (left) and
// the sections (right), on every screen. The choice is kept for the next page. Under lg
// a side covers the page: a link, a tap outside or Esc closes it.
(() => {
  const root = document.documentElement;
  const pagesNav = document.querySelector(".top-bar-row");
  const toc = document.querySelector(".toc");
  if (!pagesNav) return;
  if (!pagesNav.id) pagesNav.id = "docs-pages";
  if (toc && !toc.id) toc.id = "docs-sections";

  // The artifact's version, after the title in the side bar.
  // Set it to the next version before each publish.
  const version = "v93";
  const title = pagesNav.querySelector("strong");
  if (title) title.textContent = `SouqCraft design system ${version}`;

  const wide = () => matchMedia("(width >= 64rem)").matches;
  const stored = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const store = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };

  // Material icons "menu" and "toc"
  const icons = {
    start: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
    end: "M3 9h14V7H3v2zm0 4h14v-2H3v2zm0 4h14v-2H3v2zm16 0h2v-2h-2v2zm0-10v2h2V7h-2zm0 6h2v-2h-2v2z",
  };
  const sides = [
    { side: "start", panel: pagesNav, label: "pages" },
    toc && { side: "end", panel: toc, label: "sections" },
  ].filter(Boolean);

  const scrim = document.createElement("div");
  scrim.className = "docs-scrim";
  document.body.append(scrim);

  function set(side, open, remember) {
    const item = sides.find((s) => s.side === side);
    if (!item) return;
    root.dataset[`docs${side === "start" ? "Start" : "End"}`] = open ? "open" : "closed";
    item.button.setAttribute("aria-expanded", open);
    item.button.setAttribute("aria-label", `${open ? "Close" : "Open"} the ${item.label}`);
    item.panel.inert = !open;
    // Under lg only one side at a time
    if (open && !wide()) sides.filter((s) => s !== item).forEach((s) => set(s.side, false));
    if (remember) store(`docs-${side}`, open ? "open" : "closed");
  }

  for (const item of sides) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `docs-toggle docs-toggle-${item.side}`;
    button.setAttribute("aria-controls", item.panel.id);
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[item.side]}"/></svg>`;
    button.addEventListener("click", () => set(item.side, button.getAttribute("aria-expanded") !== "true", wide()));
    document.body.append(button);
    item.button = button;
    // Wide screens: open, or what you chose last time. Under lg: closed
    set(item.side, wide() && stored(`docs-${item.side}`) !== "closed");
  }

  const closeAll = () => sides.forEach((s) => set(s.side, false));
  scrim.addEventListener("click", closeAll);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !wide() && !document.querySelector("dialog[open]")) closeAll();
  });
  sides.forEach((s) => s.panel.addEventListener("click", (event) => {
    if (event.target.closest("a") && !wide()) closeAll();
  }));
  matchMedia("(width >= 64rem)").addEventListener("change", (event) => {
    sides.forEach((s) => set(s.side, event.matches && stored(`docs-${s.side}`) !== "closed"));
  });

  // The section on screen is marked in the right side
  if (toc) {
    const links = new Map([...toc.querySelectorAll('a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a]));
    const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    // A clicked link stays marked until the user scrolls: near the end of the page a short
    // section cannot reach the top, so its top line would still mark the one above
    let clicked = null;
    const mark = () => {
      // The same line the link scrolls to (html scroll-padding-top in docs.css), plus a few px
      const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 8;
      let current = sections[0];
      for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section;
      if (clicked) current = clicked;
      links.forEach((a, id) => a.toggleAttribute("aria-current", id === current?.id));
      links.get(current?.id)?.setAttribute("aria-current", "true");
    };
    toc.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      clicked = document.getElementById(link.getAttribute("href").slice(1));
      mark();
    });
    const release = () => {
      if (clicked) (clicked = null), mark();
    };
    ["wheel", "touchmove", "keydown"].forEach((type) => addEventListener(type, release, { passive: true }));
    addEventListener("scroll", mark, { passive: true });
    mark();
  }
})();
