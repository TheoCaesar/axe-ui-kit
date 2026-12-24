import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_LIST } from "../list/list";
import { NexaShowMore, NexaTruncatedText } from "./show-more";

type Args = { initial: number; step: number | undefined; lines: number };
const moduleMetadata = { imports: [NEXA_LIST, NexaShowMore, NexaTruncatedText] };

const meta: Meta<Args> = {
  title: "Components/Show more",
  args: { initial: 3, step: undefined, lines: 3 },
  argTypes: {
    initial: { control: { type: "number", min: 1 } },
    step: { control: { type: "number", min: 1 } },
    lines: { control: { type: "number", min: 1 } },
  },
  render: (args) => ({
    props: {
      ...args,
      people: ["Ada", "Alan", "Grace", "Katherine", "Linus", "Margaret", "Radia", "Tim", "Barbara", "Edsger"],
    },
    moduleMetadata,
    template: `<div style="width: 340px">
      <nexa-show-more [initial]="initial" [step]="step">
        <ul nexaList>
          @for (name of people; track name) { <li nexaListItem>{{ name }}</li> }
        </ul>
      </nexa-show-more>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const AList: Story = {};
export const AFewAtATime: Story = { args: { step: 3 } };

const long =
  "The harbour was quiet that morning. The boats that had left before the sun were small dots, and the ones that stayed moved up and down as if they were breathing. Somebody had painted the door of the old store blue again. It had been green for years, and before that nobody knew. We bought bread, sat on the wall, and did not talk about the train that we had to catch at four.";
/** The button is only there when the text doesn't fit. */
export const LongText: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<div style="display: grid; gap: 24px; max-width: 420px">
      <nexa-truncated-text [lines]="lines">${long}</nexa-truncated-text>
      <nexa-truncated-text [lines]="lines">This one is short, so it has no button.</nexa-truncated-text>
    </div>`,
  }),
};
