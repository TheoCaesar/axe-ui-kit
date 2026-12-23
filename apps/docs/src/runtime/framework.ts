/** Which framework the visitor reads the docs for. One choice for the whole site, kept in this browser. */
export type Framework = "react" | "angular";

const EVENT = "nexa-docs:framework";

export function getFramework(): Framework {
  return document.documentElement.dataset.framework === "angular" ? "angular" : "react";
}

export function setFramework(framework: Framework): void {
  document.documentElement.dataset.framework = framework;
  try {
    localStorage.setItem("nexa-docs-framework", framework);
  } catch {
    // Private windows may refuse. The choice then lasts for this page.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onFrameworkChange(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
