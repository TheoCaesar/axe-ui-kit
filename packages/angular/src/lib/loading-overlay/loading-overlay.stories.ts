import { Component, input, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { LOADING_OVERLAY_VEILS, type LoadingOverlayVeil } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_CARD } from "../card/card";
import { NexaInput } from "../input/input";
import { NexaSpinner } from "../spinner/spinner";
import { NEXA_LOADING_OVERLAY } from "./loading-overlay";

const form = `<nexa-card style="width: 340px">
  <nexa-card-body style="display: grid; gap: 16px">
    <nexa-input label="Name" value="Ada Lovelace" fullWidth />
    <nexa-input label="City" value="London" fullWidth />
    <button nexaButton>Save</button>
  </nexa-card-body>
</nexa-card>`;
const inputs = `[label]="label" [veil]="veil" [blur]="blur" [fullScreen]="fullScreen" [delay]="delay"`;

@Component({
  selector: "story-save",
  imports: [NEXA_CARD, NEXA_LOADING_OVERLAY, NexaButton, NexaInput],
  template: `<nexa-loading-overlay
    [loading]="loading()"
    [label]="label()"
    [veil]="veil()"
    [blur]="blur()"
    [fullScreen]="fullScreen()"
    [delay]="delay()"
  >
    <nexa-card style="width: 340px">
      <nexa-card-body style="display: grid; gap: 16px">
        <nexa-input label="Name" value="Ada Lovelace" fullWidth />
        <button nexaButton (click)="save()">Save</button>
      </nexa-card-body>
    </nexa-card>
  </nexa-loading-overlay>`,
})
class SaveDemo {
  readonly label = input("");
  readonly veil = input<LoadingOverlayVeil>();
  readonly blur = input(false);
  readonly fullScreen = input(false);
  readonly delay = input(0);
  readonly loading = signal(false);
  save(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1800);
  }
}

type Args = {
  loading: boolean;
  label: string;
  veil: LoadingOverlayVeil;
  blur: boolean;
  fullScreen: boolean;
  delay: number;
};
const moduleMetadata = {
  imports: [NEXA_CARD, NEXA_LOADING_OVERLAY, NexaButton, NexaInput, NexaSpinner, SaveDemo],
};
const meta: Meta<Args> = {
  title: "Components/Loading overlay",
  args: { loading: true, label: "Saving…", veil: "light", blur: false, fullScreen: false, delay: 150 },
  argTypes: { veil: { control: "inline-radio", options: LOADING_OVERLAY_VEILS } },
};

export default meta;
type Story = StoryObj<Args>;

export const OverAForm: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-loading-overlay [loading]="loading" ${inputs}>${form}</nexa-loading-overlay>`,
  }),
};
/** Press "Save". The focus is back on the button after it. */
export const PressSave: Story = {
  render: (args) => ({ props: args, moduleMetadata, template: `<story-save ${inputs} />` }),
};
export const WholeWindow: Story = {
  args: { fullScreen: true, blur: true, label: "Signing you in…" },
  render: PressSave.render,
};
export const WithASpinner: Story = {
  args: { veil: "strong" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-loading-overlay [loading]="loading" ${inputs}>
      <nexa-spinner nexaLoadingOverlayLoader size="lg" label="" />${form}
    </nexa-loading-overlay>`,
  }),
};
