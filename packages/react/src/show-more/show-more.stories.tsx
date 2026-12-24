import type { Meta, StoryObj } from "@storybook/react-vite";
import { List, ListItem } from "../list/list";
import { ShowMore, TruncatedText, type ShowMoreProps } from "./show-more";

const meta = {
  title: "Components/Show more",
  component: ShowMore,
  args: { initial: 3, children: null },
  argTypes: {
    initial: { control: { type: "number", min: 1 } },
    step: { control: { type: "number", min: 1 } },
  },
} satisfies Meta<ShowMoreProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const people = [
  "Ada",
  "Alan",
  "Grace",
  "Katherine",
  "Linus",
  "Margaret",
  "Radia",
  "Tim",
  "Barbara",
  "Edsger",
];
const render = (args: ShowMoreProps) => (
  <div style={{ width: 340 }}>
    <ShowMore key={args.initial} {...args}>
      <List>
        {people.map((name) => (
          <ListItem key={name}>{name}</ListItem>
        ))}
      </List>
    </ShowMore>
  </div>
);
export const AList: Story = { render };
export const AFewAtATime: Story = { args: { step: 3 }, render };

const long =
  "The harbour was quiet that morning. The boats that had left before the sun were small dots, and the ones that stayed moved up and down as if they were breathing. Somebody had painted the door of the old store blue again. It had been green for years, and before that nobody knew. We bought bread, sat on the wall, and did not talk about the train that we had to catch at four.";
/** The button is only there when the text doesn't fit. Make the window wide to see it go. */
export const LongText: StoryObj<{ lines: number }> = {
  args: { lines: 3 },
  render: ({ lines }) => (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      <TruncatedText lines={lines}>{long}</TruncatedText>
      <TruncatedText lines={lines}>This one is short, so it has no button.</TruncatedText>
    </div>
  ),
};
