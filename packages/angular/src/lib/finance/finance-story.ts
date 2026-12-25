import type { Type } from "@angular/core";

interface StoryParts {
  /** The component, and what else is in the template. */
  imports: Type<unknown>[];
  /** Style of an element around it. */
  around?: string;
  /** What goes inside the component. */
  inside?: string;
  /** More attributes, such as an output. */
  more?: string;
  /** Before and after the component. */
  before?: string;
  after?: string;
  /** Things the template uses that are not args. */
  props?: () => Record<string, unknown>;
}

/** `[size]="size" [color]="color"`, for the args that a story has. Not part of the package. */
export const bind = (args: object, ...without: string[]) =>
  Object.keys(args)
    .filter((name) => !without.includes(name))
    .map((name) => `[${name}]="${name}"`)
    .join(" ");

/** Shows one component with the args of the story. Not part of the package. */
export function show(tag: string, parts: StoryParts) {
  const { around = "", inside = "", more = "", before = "", after = "" } = parts;
  return (args: object) => ({
    props: { ...parts.props?.(), ...args },
    moduleMetadata: { imports: parts.imports },
    template: `<div style="${around}">${before}<${tag} ${bind(args)} ${more}>${inside}</${tag}>${after}</div>`,
  });
}
