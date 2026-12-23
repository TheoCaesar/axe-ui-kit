import { Component, inject, input } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { TOAST_PLACEMENTS, TOAST_VARIANTS, type ToastPlacement, type ToastVariant } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaToast, NexaToaster } from "./toast";

/** Toasts are shown from code, so the stories need a small component with the service. */
@Component({
  selector: "nexa-toast-demo",
  imports: [NexaButton],
  template: `
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      @switch (demo()) {
        @case ("action") {
          <button nexaButton (click)="archive()">Archive</button>
        }
        @case ("promise") {
          <button nexaButton (click)="upload(true)">Works</button>
          <button nexaButton (click)="upload(false)">Fails</button>
        }
        @case ("placements") {
          @for (placement of placements; track placement) {
            <button nexaButton variant="secondary" (click)="toast.info(placement, { placement })">
              {{ placement }}
            </button>
          }
        }
        @case ("persistent") {
          <button nexaButton (click)="toast.warning('You are offline', { id: 'offline', duration: forever })">
            Go offline
          </button>
          <button nexaButton variant="secondary" (click)="toast.dismiss('offline')">Back online</button>
        }
        @default {
          <button nexaButton (click)="toast.success('Profile saved')">Success</button>
          <button nexaButton (click)="toast.info('A new version is available')">Info</button>
          <button nexaButton (click)="toast.warning('Your trial ends tomorrow')">Warning</button>
          <button
            nexaButton
            (click)="toast.error('Upload failed', { description: 'The file is larger than 10 MB.' })"
          >
            Error
          </button>
        }
      }
    </div>
  `,
})
class ToastDemo {
  readonly demo = input("statuses");
  protected readonly toast = inject(NexaToast);
  protected readonly placements = TOAST_PLACEMENTS;
  protected readonly forever = Infinity;

  protected archive(): void {
    this.toast.show({
      title: "Message archived",
      status: "neutral",
      action: { label: "Undo", onClick: () => this.toast.success("Restored") },
    });
  }

  protected upload(ok: boolean): void {
    const save = new Promise<string>((resolve, reject) =>
      setTimeout(() => (ok ? resolve("report.pdf") : reject(new Error("No connection"))), 1500),
    );
    this.toast
      .promise(save, {
        loading: "Uploading…",
        success: (file) => `${file} uploaded`,
        error: (error) => ({ title: "Upload failed", description: (error as Error).message }),
      })
      .catch(() => {});
  }
}

type Args = {
  placement: ToastPlacement;
  variant: ToastVariant;
  duration: number;
  max: number;
  closable: boolean;
  showProgress: boolean;
};

const story = (demo: string): NonNullable<Story["render"]> => {
  return (args) => ({
    props: args,
    moduleMetadata: { imports: [ToastDemo, NexaToaster] },
    template: `
      <nexa-toast-demo demo="${demo}" />
      <nexa-toaster [placement]="placement" [variant]="variant" [duration]="duration" [max]="max"
        [closable]="closable" [showProgress]="showProgress" />`,
  });
};

const meta: Meta<Args> = {
  title: "Components/Toast",
  args: {
    placement: "bottom-end",
    variant: "surface",
    duration: 5000,
    max: 4,
    closable: true,
    showProgress: false,
  },
  argTypes: {
    placement: { control: "select", options: TOAST_PLACEMENTS },
    variant: { control: "inline-radio", options: TOAST_VARIANTS },
  },
  render: (args, context) => story("statuses")(args, context),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Subtle: Story = { args: { variant: "subtle" } };
export const Solid: Story = { args: { variant: "solid" } };
/** The bar shows the time left; it stops while the pointer is on the toasts. */
export const WithProgress: Story = { args: { showProgress: true } };
export const WithAction: Story = { render: story("action") };
/** One toast that follows a promise: loading, then the result. */
export const FollowPromise: Story = { render: story("promise") };
export const Placements: Story = { render: story("placements") };
/** Stays until it is closed from code or with the ×. */
export const Persistent: Story = { render: story("persistent") };
