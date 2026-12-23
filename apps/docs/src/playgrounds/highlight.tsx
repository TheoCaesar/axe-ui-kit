import type { ReactNode } from "react";

/** Colours the short pieces of JSX and Angular templates of the playgrounds. The rest of the site uses Shiki. */
export function highlight(code: string): ReactNode[] {
  const pattern = /(<\/?[\w.-]+|\/?>)|("[^"]*")|(\{[^{}]*\})|([\w[\]().#-]+)(?==)|(\w+)(?=[^<>]*>)/g;
  const kinds = ["tag", "string", "value", "attribute", "attribute"];
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    parts.push(code.slice(last, match.index));
    const kind = kinds[match.slice(1).findIndex((group) => group !== undefined)];
    parts.push(
      <span key={match.index} className={`code-${kind}`}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  parts.push(code.slice(last));
  return parts;
}
