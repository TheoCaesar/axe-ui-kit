import { INFINITE_SCROLL_MODES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Card, CardBody } from "../card/card";
import { InfiniteScroll, type InfiniteScrollProps } from "./infinite-scroll";

const meta = {
  title: "Components/Infinite scroll",
  component: InfiniteScroll,
  args: { hasMore: true, onLoadMore: () => {}, mode: "auto" },
  argTypes: {
    mode: { control: "inline-radio", options: INFINITE_SCROLL_MODES },
    autoLoads: { control: { type: "number", min: 0 } },
  },
  parameters: { layout: "padded" },
} satisfies Meta<InfiniteScrollProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Demo({ failOnce = false, ...args }: InfiniteScrollProps & { failOnce?: boolean }) {
  const [count, setCount] = useState(12);
  const failed = useRef(!failOnce);
  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      <InfiniteScroll
        {...args}
        hasMore={count < 48}
        onLoadMore={async () => {
          await wait(900);
          if (!failed.current) {
            failed.current = true;
            throw new Error("No network");
          }
          setCount((old) => old + 12);
        }}
      >
        <div style={{ display: "grid", gap: 12 }}>
          {Array.from({ length: count }, (_, i) => (
            <Card key={i}>
              <CardBody>Message {i + 1}</CardBody>
            </Card>
          ))}
        </div>
      </InfiniteScroll>
    </div>
  );
}
/** Four parts of 12, one every time you come near the end. */
export const WhileScrolling: Story = { render: (args) => <Demo {...args} /> };
export const WithAButton: Story = { args: { mode: "button" }, render: WhileScrolling.render };
/** Loads once by itself, and then asks. Good when something is below the list. */
export const FirstByItselfThenAButton: Story = { args: { autoLoads: 1 }, render: WhileScrolling.render };
export const WhenItGoesWrong: Story = { render: (args) => <Demo {...args} failOnce /> };
