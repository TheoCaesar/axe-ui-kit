import {
  BOTTOM_NAVIGATION_INDICATORS,
  BOTTOM_NAVIGATION_LABEL_MODES,
  BOTTOM_NAVIGATION_SIZES,
  BOTTOM_NAVIGATION_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PathIcon } from "../utils/icon";
import { BottomNavigation, BottomNavigationItem } from "./bottom-navigation";

const home = <PathIcon d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6" />;
const search = <PathIcon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />;
const plus = <PathIcon d="M12 5v14M5 12h14" />;
const mail = <PathIcon d="M3 6h18v12H3zM3 7l9 7 9-7" />;
const person = <PathIcon d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0" />;

const items = (raised: boolean) => [
  <BottomNavigationItem key="1" value="home" icon={home}>
    Home
  </BottomNavigationItem>,
  <BottomNavigationItem key="2" value="search" icon={search}>
    Search
  </BottomNavigationItem>,
  raised && (
    <BottomNavigationItem key="3" value="new" icon={plus} raised>
      New
    </BottomNavigationItem>
  ),
  <BottomNavigationItem key="4" value="mail" icon={mail} badge={3} badgeLabel="3 new">
    Mail
  </BottomNavigationItem>,
  <BottomNavigationItem key="5" value="me" icon={person}>
    Me
  </BottomNavigationItem>,
];

const meta = {
  title: "Components/BottomNavigation",
  component: BottomNavigation,
  args: {
    "aria-label": "Main",
    defaultValue: "home",
    variant: "elevated",
    size: "md",
    showLabels: "always",
    indicator: "pill",
    floating: false,
    bordered: false,
    hideOnScroll: false,
    children: items(false),
  },
  argTypes: {
    variant: { control: "select", options: BOTTOM_NAVIGATION_VARIANTS },
    size: { control: "inline-radio", options: BOTTOM_NAVIGATION_SIZES },
    showLabels: { control: "inline-radio", options: BOTTOM_NAVIGATION_LABEL_MODES },
    indicator: { control: "inline-radio", options: BOTTOM_NAVIGATION_INDICATORS },
    children: { control: false },
  },
  render: (args) => (
    <div
      style={{ width: 360, maxWidth: "100%", height: 420, overflowY: "auto" }}
      tabIndex={0}
      role="region"
      aria-label="Phone"
    >
      <div style={{ padding: 16, minHeight: 700 }}>The page. Scroll down and up.</div>
      <BottomNavigation {...args} position="sticky" />
    </div>
  ),
} satisfies Meta<typeof BottomNavigation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ButtonInTheMiddle: Story = { args: { children: items(true) } };
export const Floating: Story = { args: { floating: true } };
export const OnlyTheChosenName: Story = { args: { showLabels: "active" } };
export const InTheMainColour: Story = { args: { variant: "primary" } };
/** Scroll down: it goes away. Scroll up: it is back. */
export const HidesOnScroll: Story = { args: { hideOnScroll: true } };
