import {
  PAGINATION_ALIGNMENTS,
  PAGINATION_SHAPES,
  PAGINATION_SIZES,
  PAGINATION_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaPagination } from "./pagination";

type Args = {
  count: number;
  page: number;
  variant: (typeof PAGINATION_VARIANTS)[number];
  size: (typeof PAGINATION_SIZES)[number];
  shape: (typeof PAGINATION_SHAPES)[number];
  align: (typeof PAGINATION_ALIGNMENTS)[number];
  siblings: number;
  boundaries: number;
  showPrevNext: boolean;
  showFirstLast: boolean;
  compact: boolean;
  disabled: boolean;
};

const imports = [NexaPagination];

const meta: Meta<Args> = {
  title: "Components/Pagination",
  args: {
    count: 12,
    page: 6,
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<nexa-pagination [count]="count" [(page)]="page" [variant]="variant" [size]="size" [shape]="shape" [align]="align"
      [siblings]="siblings" [boundaries]="boundaries" [showPrevNext]="showPrevNext" [showFirstLast]="showFirstLast"
      [compact]="compact" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Ghost: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Subtle: Story = { args: { variant: "subtle" } };
export const Circle: Story = { args: { variant: "outline", shape: "circle" } };
export const FirstAndLast: Story = { args: { showFirstLast: true } };
export const MoreNeighbours: Story = { args: { count: 30, page: 15, siblings: 2, boundaries: 2 } };
export const Compact: Story = { args: { compact: true, showFirstLast: true } };
export const Disabled: Story = { args: { disabled: true } };

export const Links: Story = {
  render: () => ({
    props: { href: (page: number) => `?page=${page}` },
    moduleMetadata: { imports },
    template: `<nexa-pagination [count]="12" [getHref]="href" />`,
  }),
};

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 1rem">
      <nexa-pagination size="sm" count="8" variant="outline" />
      <nexa-pagination size="md" count="8" variant="outline" />
      <nexa-pagination size="lg" count="8" variant="outline" />
    </div>`,
  }),
};

/** Everything a table footer needs. */
export const TableFooter: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-pagination total="243" variant="outline" size="sm" showRange showJump showFirstLast
      [pageSizeOptions]="[10, 25, 50]" />`,
  }),
};

/** The full width: which rows and how many at the start, the page buttons at the end. */
export const Split: Story = {
  parameters: { layout: "padded" },
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-pagination total="243" variant="outline" size="sm" align="split" showRange showFirstLast
      [pageSizeOptions]="[10, 25, 50]" />`,
  }),
};

export const Alignment: Story = {
  parameters: { layout: "padded" },
  render: () => ({
    props: { alignments: PAGINATION_ALIGNMENTS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 1rem">
      @for (align of alignments; track align) {
        <nexa-pagination [align]="align" total="80" showRange [pageSizeOptions]="[10, 25]" />
      }
    </div>`,
  }),
};

export const Translated: Story = {
  render: () => ({
    props: {
      labels: {
        nav: "Paginering",
        previous: "Vorige pagina",
        next: "Volgende pagina",
        page: (page: number) => `Pagina ${page}`,
        range: (from: number, to: number, total: number) => `${from} t/m ${to} van ${total}`,
      },
    },
    moduleMetadata: { imports },
    template: `<nexa-pagination total="97" showRange [labels]="labels" />`,
  }),
};
