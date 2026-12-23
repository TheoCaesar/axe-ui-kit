/** Small things every page has: copying code, opening long code, and marking the current heading. */

for (const box of document.querySelectorAll<HTMLElement>("[data-codebox]")) {
  const code = box.querySelector<HTMLElement>(".codebox__code")!;
  const copy = box.querySelector<HTMLButtonElement>("[data-copy]")!;
  const more = box.querySelector<HTMLButtonElement>("[data-more]")!;
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(code.textContent.trim());
    copy.textContent = "Copied";
    setTimeout(() => (copy.textContent = "Copy"), 1600);
  });
  // By the number of lines, as code for the other framework is hidden and has no height.
  if (code.querySelectorAll(".line").length > 18) {
    box.dataset.codebox = "closed";
    more.hidden = false;
    more.addEventListener("click", () => {
      const open = box.dataset.codebox === "closed";
      box.dataset.codebox = open ? "open" : "closed";
      more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? "Show less" : "Show all code";
    });
  }
}
// Code that scrolls sideways must be reachable with the keyboard; Shiki's <pre> has a tabindex for that.

const links = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>(".toc a")].map((link) => [
    decodeURIComponent(link.hash.slice(1)),
    link,
  ]),
);
if (links.size > 0) {
  const headings = [...links.keys()].map((id) => document.getElementById(id)).filter((one) => one !== null);
  const mark = () => {
    const current =
      headings.filter((heading) => heading.getBoundingClientRect().top < 140).at(-1) ?? headings[0];
    for (const [id, link] of links) {
      if (id === current?.id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  };
  let waiting = false;
  addEventListener(
    "scroll",
    () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => {
        waiting = false;
        mark();
      });
    },
    { passive: true },
  );
  mark();
}
