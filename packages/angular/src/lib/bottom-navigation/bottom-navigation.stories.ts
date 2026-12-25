import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BOTTOM_NAVIGATION_INDICATORS,
  BOTTOM_NAVIGATION_LABEL_MODES,
  BOTTOM_NAVIGATION_SIZES,
  BOTTOM_NAVIGATION_VARIANTS,
} from "@nexa-ui/core";
import { bind } from "../finance/finance-story";
import { NexaPathIcon } from "../utils/icon";
import { NEXA_BOTTOM_NAVIGATION } from "./bottom-navigation";

const item = (value: string, label: string, path: string, more = "") =>
  `<li><button nexaBottomNavigationItem value="${value}" ${more}><svg nexaBottomNavigationIcon nexaPathIcon d="${path}" />${label}</button></li>`;
const items = (raised: boolean) =>
  item("home", "Home", "M4 11l8-7 8 7v9H4zM10 20v-6h4v6") +
  item("search", "Search", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4") +
  (raised ? item("new", "New", "M12 5v14M5 12h14", "raised") : "") +
  item("mail", "Mail", "M3 6h18v12H3zM3 7l9 7 9-7", '[badge]="3" badgeLabel="3 new"') +
  item("me", "Me", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0");
const onAPhone = (raised: boolean) => (args: object) => ({
  props: args,
  moduleMetadata: { imports: [NexaPathIcon, ...NEXA_BOTTOM_NAVIGATION] },
  template: `<div style="width: 360px; max-width: 100%; height: 420px; overflow-y: auto" tabindex="0" role="region" aria-label="Phone">
    <div style="padding: 16px; min-height: 700px">The page. Scroll down and up.</div>
    <nav nexaBottomNavigation aria-label="Main" position="sticky" ${bind(args)}>${items(raised)}</nav></div>`,
});

const meta: Meta = {
  title: "Components/BottomNavigation",
  args: {
    value: "home",
    variant: "elevated",
    size: "md",
    showLabels: "always",
    indicator: "pill",
    floating: false,
    bordered: false,
    hideOnScroll: false,
  },
  argTypes: {
    variant: { control: "select", options: BOTTOM_NAVIGATION_VARIANTS },
    size: { control: "inline-radio", options: BOTTOM_NAVIGATION_SIZES },
    showLabels: { control: "inline-radio", options: BOTTOM_NAVIGATION_LABEL_MODES },
    indicator: { control: "inline-radio", options: BOTTOM_NAVIGATION_INDICATORS },
  },
  render: onAPhone(false),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const ButtonInTheMiddle: Story = { render: onAPhone(true) };
export const Floating: Story = { args: { floating: true } };
export const OnlyTheChosenName: Story = { args: { showLabels: "active" } };
export const InTheMainColour: Story = { args: { variant: "primary" } };
/** Scroll down: it goes away. Scroll up: it is back. */
export const HidesOnScroll: Story = { args: { hideOnScroll: true } };
