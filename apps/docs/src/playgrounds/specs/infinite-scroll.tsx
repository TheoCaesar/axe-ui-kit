import { INFINITE_SCROLL_MODES } from "@nexa-ui/core";
import { InfiniteScroll, List, ListItem } from "@nexa-ui/react";
import { useState } from "react";
import { bool, oneOf, type Values } from "../controls";
import type { PlaygroundSpec } from "../playground";

function Demo({ fails, ...props }: Values) {
  const [count, setCount] = useState(6);
  const load = async () => {
    await new Promise((done) => setTimeout(done, 900));
    if (fails) throw new Error("offline");
    setCount((old) => old + 6);
  };
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Messages"
      style={{ width: "20rem", height: "14rem", overflow: "auto" }}
    >
      <InfiniteScroll hasMore={count < 24} onLoadMore={load} {...props}>
        <List>
          {Array.from({ length: count }, (_, i) => (
            <ListItem key={i}>Message {i + 1}</ListItem>
          ))}
        </List>
      </InfiniteScroll>
    </div>
  );
}

export default {
  controls: { mode: oneOf(INFINITE_SCROLL_MODES, "button"), fails: bool(false, null) },
  always: ["mode"],
  render: (props) => <Demo {...props} />,
  react: (a) => `<InfiniteScroll hasMore={hasMore} onLoadMore={loadMore}${a}>…</InfiniteScroll>`,
  angular: (a) =>
    `<nexa-infinite-scroll [hasMore]="hasMore()" [loading]="loading()" [error]="error()" (loadMore)="load()"${a}>…</nexa-infinite-scroll>`,
} satisfies PlaygroundSpec;
