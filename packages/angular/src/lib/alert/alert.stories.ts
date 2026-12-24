import { ALERT_ROLES, ALERT_STATUSES, ALERT_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NEXA_ALERT } from "./alert";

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
    moduleMetadata: { imports: [NEXA_ALERT] },
    template: `<nexa-alert [status]="status" [variant]="variant" [alertRole]="alertRole" [alertTitle]="alertTitle"
      [closable]="closable" [hideIcon]="hideIcon">{{ message }}</nexa-alert>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { variants: ALERT_VARIANTS, statuses: ALERT_STATUSES },
    moduleMetadata: { imports: [NEXA_ALERT] },
    template: `<div style="display: grid; gap: 24px">
      @for (v of variants; track v) {
        <div style="display: grid; gap: 8px">
          @for (s of statuses; track s) {
            <nexa-alert [status]="s" [variant]="v" [alertTitle]="s + ' · ' + v" alertRole="none">Something you should know about.</nexa-alert>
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
    moduleMetadata: { imports: [NEXA_ALERT, NexaButton] },
    template: `<nexa-alert status="danger" alertTitle="Upload failed" closable>
      The server didn't respond.
      <button nexaButton nexaAlertAction size="sm" variant="danger">Retry</button>
    </nexa-alert>`,
  }),
};
export const AnnouncedOnSave: Story = {
  render: () => ({
    props: { shown: false },
    moduleMetadata: { imports: [NEXA_ALERT, NexaButton] },
    template: `<div style="display: grid; gap: 12px">
      <button nexaButton [disabled]="shown" (click)="shown = true">Save</button>
      @if (shown) {
        <nexa-alert status="success" closable (openChange)="shown = $event">Settings saved.</nexa-alert>
      }
    </div>`,
  }),
};

export const Bordered: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_ALERT] },
    template: `<div style="display: grid; gap: 16px">
      @for (bordered of [false, true]; track bordered) {
        <nexa-alert [bordered]="bordered" alertTitle="Heads up">A new version is available.</nexa-alert>
      }
    </div>`,
  }),
};
