import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NEXA_CARD } from "../card/card";
import { NexaInput } from "../input/input";
import { NEXA_TOUR } from "./tour";

const meta: Meta = { title: "Components/Tour", parameters: { layout: "padded" } };

export default meta;
type Story = StoryObj;

/** The arrow keys go back and on, Escape stops. */
export const ShowMeAround: Story = {
  render: () => ({
    props: { open: false, finished: false },
    moduleMetadata: { imports: [NEXA_CARD, NEXA_TOUR, NexaButton, NexaInput] },
    template: `<div style="display: grid; gap: 24px; max-width: 640px">
      <div style="display: flex; gap: 16px; align-items: center">
        <button nexaButton (click)="open = true">Show me around</button>
        @if (finished) { <span>You have seen it all.</span> }
      </div>
      <div id="tour-search" style="width: 280px"><nexa-input label="Search" fullWidth /></div>
      <nexa-card id="tour-card" style="width: 280px"><nexa-card-body>Three tasks for today</nexa-card-body></nexa-card>
      <div><button nexaButton id="tour-new" variant="secondary">New project</button></div>
      <nexa-tour [(open)]="open" (finished)="finished = true">
        <ng-template nexaTourStep stepTitle="Welcome">In four steps you know your way around.</ng-template>
        <ng-template nexaTourStep target="#tour-search" stepTitle="Search">Find people, files and messages here.</ng-template>
        <ng-template nexaTourStep target="#tour-card" stepTitle="Your work" placement="right">Everything that waits for you is in one place.</ng-template>
        <ng-template nexaTourStep target="#tour-new" stepTitle="Start something" placement="top">That was it. Have fun!</ng-template>
      </nexa-tour>
    </div>`,
  }),
};
