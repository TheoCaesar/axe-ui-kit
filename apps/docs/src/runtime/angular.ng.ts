import { createComponent, type ApplicationRef, type ComponentRef, type Type } from "@angular/core";
import { createApplication } from "@angular/platform-browser";

/** One Angular app for all examples on the page, so they share services such as NexaToast. */
let app: Promise<ApplicationRef> | undefined;

export interface AngularMount {
  update(inputs: Record<string, unknown>): void;
  destroy(): void;
}

/** Draws an Angular component in `host`. */
export async function mountAngular(
  component: Type<unknown>,
  host: HTMLElement,
  inputs: Record<string, unknown> = {},
): Promise<AngularMount> {
  app ??= createApplication();
  const ref = await app;
  const element = document.createElement("div");
  host.replaceChildren(element);
  const created: ComponentRef<unknown> = createComponent(component, {
    environmentInjector: ref.injector,
    hostElement: element,
  });
  const update = (next: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(next)) created.setInput(name, value);
  };
  update(inputs);
  ref.attachView(created.hostView);
  return { update, destroy: () => created.destroy() };
}
