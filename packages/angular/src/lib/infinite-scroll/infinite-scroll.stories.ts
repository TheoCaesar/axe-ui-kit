import { Component, computed, input, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { INFINITE_SCROLL_MODES, type InfiniteScrollMode } from "@nexa-ui/core";
import { NEXA_CARD } from "../card/card";
import { NEXA_INFINITE_SCROLL } from "./infinite-scroll";

@Component({
  selector: "story-infinite-scroll",
  imports: [NEXA_CARD, NEXA_INFINITE_SCROLL],
  template: `<div style="max-width: 480px; margin: 0 auto">
    <nexa-infinite-scroll
      [hasMore]="rows().length < 48"
      [loading]="loading()"
      [error]="error()"
      [mode]="mode()"
      [autoLoads]="autoLoads()"
      (loadMore)="load()"
    >
      <div style="display: grid; gap: 12px">
        @for (row of rows(); track row) {
          <nexa-card
            ><nexa-card-body>Message {{ row }}</nexa-card-body></nexa-card
          >
        }
      </div>
    </nexa-infinite-scroll>
  </div>`,
})
class Demo {
  readonly mode = input<InfiniteScrollMode>("auto");
  readonly autoLoads = input<number>();
  readonly failOnce = input(false);
  readonly loading = signal(false);
  readonly error = signal(false);
  private readonly count = signal(12);
  readonly rows = computed(() => Array.from({ length: this.count() }, (_, i) => i + 1));
  private failed = false;

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    setTimeout(() => {
      this.loading.set(false);
      if (this.failOnce() && !this.failed) {
        this.failed = true;
        this.error.set(true);
      } else this.count.update((count) => count + 12);
    }, 900);
  }
}

type Args = { mode: InfiniteScrollMode; autoLoads: number | undefined; failOnce: boolean };
const meta: Meta<Args> = {
  title: "Components/Infinite scroll",
  args: { mode: "auto", autoLoads: undefined, failOnce: false },
  argTypes: {
    mode: { control: "inline-radio", options: INFINITE_SCROLL_MODES },
    autoLoads: { control: { type: "number", min: 0 } },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [Demo] },
    template: `<story-infinite-scroll [mode]="mode" [autoLoads]="autoLoads" [failOnce]="failOnce" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Four parts of 12, one every time you come near the end. */
export const WhileScrolling: Story = {};
export const WithAButton: Story = { args: { mode: "button" } };
/** Loads once by itself, and then asks. Good when something is below the list. */
export const FirstByItselfThenAButton: Story = { args: { autoLoads: 1 } };
export const WhenItGoesWrong: Story = { args: { failOnce: true } };
