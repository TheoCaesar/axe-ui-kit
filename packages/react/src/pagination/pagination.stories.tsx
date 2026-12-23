import {
  PAGINATION_ALIGNMENTS,
  PAGINATION_SHAPES,
  PAGINATION_SIZES,
  PAGINATION_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination, type PaginationProps } from "./pagination";

const meta = {
  title: "Components/Pagination",
  component: Pagination,
  args: {
    count: 12,
    defaultPage: 6,
    variant: "ghost",
    size: "md",
    shape: "rounded",
    align: "start",
    siblings: 1,
    boundaries: 1,
    showPrevNext: true,
    showFirstLast: false,
    compact: false,
    disabled: false,
  },
  argTypes: {
    align: { control: "inline-radio", options: PAGINATION_ALIGNMENTS },
    variant: { control: "inline-radio", options: PAGINATION_VARIANTS },
    size: { control: "inline-radio", options: PAGINATION_SIZES },
    shape: { control: "inline-radio", options: PAGINATION_SHAPES },
  },
} satisfies Meta<PaginationProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ghost: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Subtle: Story = { args: { variant: "subtle" } };
export const Circle: Story = { args: { variant: "outline", shape: "circle" } };
export const FirstAndLast: Story = { args: { showFirstLast: true } };
export const MoreNeighbours: Story = { args: { count: 30, defaultPage: 15, siblings: 2, boundaries: 2 } };
export const Compact: Story = { args: { compact: true, showFirstLast: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Links: Story = { args: { getHref: (page: number) => `?page=${page}` } };

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {PAGINATION_SIZES.map((size) => (
        <Pagination key={size} size={size} count={8} variant="outline" />
      ))}
    </div>
  ),
};

/** Everything a table footer needs. */
export const TableFooter: Story = {
  render: () => (
    <Pagination
      total={243}
      variant="outline"
      size="sm"
      showRange
      showJump
      showFirstLast
      pageSizeOptions={[10, 25, 50]}
    />
  ),
};

/** The full width: which rows and how many at the start, the page buttons at the end. */
export const Split: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <Pagination
      total={243}
      variant="outline"
      size="sm"
      align="split"
      showRange
      showFirstLast
      pageSizeOptions={[10, 25, 50]}
    />
  ),
};

export const Alignment: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {PAGINATION_ALIGNMENTS.map((align) => (
        <Pagination key={align} align={align} total={80} showRange pageSizeOptions={[10, 25]} />
      ))}
    </div>
  ),
};

export const Translated: Story = {
  render: () => (
    <Pagination
      total={97}
      showRange
      labels={{
        nav: "Paginering",
        previous: "Vorige pagina",
        next: "Volgende pagina",
        page: (page) => `Pagina ${page}`,
        range: (from, to, total) => `${from} t/m ${to} van ${total}`,
      }}
    />
  ),
};
