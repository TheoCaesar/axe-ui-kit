import { ALERT_ROLES, ALERT_STATUSES, ALERT_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeButton } from "../button/button";
import { AXE_ALERT } from "./alert";

type Args = {
  alertTitle: string;
  message: string;
  status: (typeof ALERT_STATUSES)[number];
  variant: (typeof ALERT_VARIANTS)[number];
  alertRole: (typeof ALERT_ROLES)[number];
  closable: boolean;
  hideIcon: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Alert",
  args: {
    alertTitle: "Heads up",
    message: "A new version is available. Reload to update.",
    status: "info",
    variant: "subtle",
    alertRole: "status",
    closable: false,
    hideIcon: false,
  },
  argTypes: {
    status: { control: "select", options: ALERT_STATUSES },
    variant: { control: "select", options: ALERT_VARIANTS },
    alertRole: { control: "select", options: ALERT_ROLES },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [AXE_ALERT] },
    template: `<axe-alert [status]="status" [variant]="variant" [alertRole]="alertRole" [alertTitle]="alertTitle"
      [closable]="closable" [hideIcon]="hideIcon">{{ message }}</axe-alert>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { variants: ALERT_VARIANTS, statuses: ALERT_STATUSES },
    moduleMetadata: { imports: [AXE_ALERT] },
    template: `<div style="display: grid; gap: 24px">
      @for (v of variants; track v) {
        <div style="display: grid; gap: 8px">
          @for (s of statuses; track s) {
            <axe-alert [status]="s" [variant]="v" [alertTitle]="s + ' · ' + v" alertRole="none">Something you should know about.</axe-alert>
          }
        </div>
      }
    </div>`,
  }),
};
export const DescriptionOnly: Story = { args: { alertTitle: "", status: "success", message: "Saved." } };
export const Closable: Story = { args: { closable: true } };
export const NoIcon: Story = { args: { hideIcon: true } };
export const WithAction: Story = {
  render: () => ({
    moduleMetadata: { imports: [AXE_ALERT, AxeButton] },
    template: `<axe-alert status="danger" alertTitle="Upload failed" closable>
      The server didn't respond.
      <button axeButton axeAlertAction size="sm" variant="danger">Retry</button>
    </axe-alert>`,
  }),
};
export const AnnouncedOnSave: Story = {
  render: () => ({
    props: { shown: false },
    moduleMetadata: { imports: [AXE_ALERT, AxeButton] },
    template: `<div style="display: grid; gap: 12px">
      <button axeButton [disabled]="shown" (click)="shown = true">Save</button>
      @if (shown) {
        <axe-alert status="success" closable (openChange)="shown = $event">Settings saved.</axe-alert>
      }
    </div>`,
  }),
};
