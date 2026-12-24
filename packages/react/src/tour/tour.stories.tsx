import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Card, CardBody } from "../card/card";
import { Input } from "../input/input";
import { Tour, type TourProps } from "./tour";

const meta = {
  title: "Components/Tour",
  component: Tour,
  args: {
    steps: [
      { title: "Welcome", content: "In four steps you know your way around." },
      { target: "#tour-search", title: "Search", content: "Find people, files and messages here." },
      {
        target: "#tour-card",
        title: "Your work",
        content: "Everything that waits for you is in one place.",
        placement: "right",
      },
      { target: "#tour-new", title: "Start something", content: "That was it. Have fun!", placement: "top" },
    ],
  },
  parameters: { layout: "padded" },
} satisfies Meta<TourProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: TourProps) {
  const [open, setOpen] = useState(false);
  const [finished, setFinished] = useState(false);
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 640 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <Button onClick={() => setOpen(true)}>Show me around</Button>
        {finished && <span>You have seen it all.</span>}
      </div>
      <div id="tour-search" style={{ width: 280 }}>
        <Input label="Search" fullWidth />
      </div>
      <Card id="tour-card" style={{ width: 280 }}>
        <CardBody>Three tasks for today</CardBody>
      </Card>
      <div>
        <Button id="tour-new" variant="secondary">
          New project
        </Button>
      </div>
      <Tour {...args} open={open} onOpenChange={setOpen} onFinish={() => setFinished(true)} />
    </div>
  );
}
/** The arrow keys go back and on, Escape stops. */
export const ShowMeAround: Story = { render: (args) => <Demo {...args} /> };
