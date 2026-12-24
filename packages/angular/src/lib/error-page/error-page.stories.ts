import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { ERROR_PAGE_CODES, ERROR_PAGE_SIZES, type ErrorPageCode, type ErrorPageSize } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaBackButton } from "../utility-buttons/utility-buttons";
import { NEXA_ERROR_PAGE } from "./error-page";

type Args = {
  code: ErrorPageCode;
  size: ErrorPageSize;
  hideCode: boolean;
  errorTitle: string | undefined;
  description: string | undefined;
  reference: string | undefined;
};
const meta: Meta<Args> = {
  title: "Components/Error page",
  args: {
    code: "404",
    size: "md",
    hideCode: false,
    errorTitle: undefined,
    description: undefined,
    reference: undefined,
  },
  argTypes: {
    code: { control: "inline-radio", options: ERROR_PAGE_CODES },
    size: { control: "inline-radio", options: ERROR_PAGE_SIZES },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NEXA_ERROR_PAGE, NexaBackButton, NexaButton] },
    template: `<nexa-error-page [code]="code" [size]="size" [hideCode]="hideCode" [errorTitle]="errorTitle"
      [description]="description" [reference]="reference">
      <button nexaBackButton></button>
      <a nexaButton href="#home">Go to the home page</a>
    </nexa-error-page>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const NotFound: Story = {};
export const ServerError: Story = {
  args: { code: "500", reference: "Error 7f3a-21, for our support team", size: "lg" },
};
export const YourOwnTexts: Story = {
  args: { code: "403", errorTitle: "This board is private", description: "Ask Ada to share it with you." },
};
