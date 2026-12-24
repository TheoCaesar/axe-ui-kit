import { ERROR_PAGE_CODES, ERROR_PAGE_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinkButton } from "../link/link";
import { BackButton } from "../utility-buttons/utility-buttons";
import { ErrorPage, type ErrorPageProps } from "./error-page";

const meta = {
  title: "Components/Error page",
  component: ErrorPage,
  args: {
    code: "404",
    size: "md",
    hideCode: false,
    children: (
      <>
        <BackButton />
        <LinkButton href="#home">Go to the home page</LinkButton>
      </>
    ),
  },
  argTypes: {
    code: { control: "inline-radio", options: ERROR_PAGE_CODES },
    size: { control: "inline-radio", options: ERROR_PAGE_SIZES },
  },
  parameters: { layout: "padded" },
} satisfies Meta<ErrorPageProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = {};
export const ServerError: Story = {
  args: { code: "500", reference: "Error 7f3a-21, for our support team", size: "lg" },
};
export const YourOwnTexts: Story = {
  args: { code: "403", title: "This board is private", description: "Ask Ada to share it with you." },
};
