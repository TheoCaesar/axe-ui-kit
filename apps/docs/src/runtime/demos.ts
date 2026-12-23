import type { Type } from "@angular/core";
import { createElement, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import type { PlaygroundSpec } from "../playgrounds/playground";
import { getFramework, onFrameworkChange, type Framework } from "./framework";

/*
 * Brings the examples to life. The page already shows each one as plain HTML; once it comes near the screen,
 * the real React or Angular component takes its place. So a page only loads the framework that is asked for.
 */
const reactExamples = import.meta.glob<{ default: ComponentType }>("../examples/*/*.tsx");
const angularExamples = import.meta.glob<{ default: Type<unknown> }>("../examples/*/*.ng.ts");
const playgrounds = import.meta.glob<{ default: PlaygroundSpec }>("../playgrounds/specs/*.tsx");

/** What to run before something else is drawn in an element. */
const cleanups = new WeakMap<HTMLElement, () => void>();
/** The framework an element was last asked to show, as loading takes a moment. */
const wanted = new WeakMap<HTMLElement, Framework>();

async function load(element: HTMLElement, framework: Framework): Promise<void> {
  const name = element.dataset.example!;
  wanted.set(element, framework);
  try {
    if (framework === "angular") {
      const [{ default: component }, { mountAngular }] = await Promise.all([
        angularExamples[`../examples/${name}.ng.ts`]!(),
        import("./angular.ng"),
      ]);
      if (wanted.get(element) !== framework) return;
      cleanups.get(element)?.();
      const mounted = await mountAngular(component, element);
      cleanups.set(element, mounted.destroy);
    } else {
      const { default: component } = await reactExamples[`../examples/${name}.tsx`]!();
      if (wanted.get(element) !== framework) return;
      cleanups.get(element)?.();
      element.replaceChildren();
      const root = createRoot(element);
      root.render(createElement(component));
      cleanups.set(element, () => root.unmount());
    }
    element.dataset.live = framework;
  } catch (error) {
    console.error(error);
    element.textContent = "This example could not be loaded. Reload the page to try again.";
  }
}

async function loadPlayground(element: HTMLElement): Promise<void> {
  const slug = element.dataset.playground!;
  const [{ default: spec }, { Playground }] = await Promise.all([
    playgrounds[`../playgrounds/specs/${slug}.tsx`]!(),
    import("../playgrounds/playground"),
  ]);
  element.replaceChildren();
  createRoot(element).render(createElement(Playground, { slug, spec }));
  element.dataset.live = "true";
}

const seen = new Set<HTMLElement>();
const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      const element = target as HTMLElement;
      observer.unobserve(element);
      seen.add(element);
      void load(element, getFramework());
    }
  },
  { rootMargin: "300px" },
);
for (const element of document.querySelectorAll<HTMLElement>("[data-example]")) observer.observe(element);
// At the top of the page, and the examples below may need it: the one of Toast holds the <Toaster>.
for (const element of document.querySelectorAll<HTMLElement>("[data-playground]"))
  void loadPlayground(element);
onFrameworkChange(() => {
  for (const element of seen) void load(element, getFramework());
});
