import { DIALOG_PLACEMENTS, DIALOG_SCROLL_BEHAVIORS, DIALOG_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NexaInput } from "../input/input";
import { NEXA_DIALOG } from "./dialog";

type Args = {
  size: (typeof DIALOG_SIZES)[number];
  placement: (typeof DIALOG_PLACEMENTS)[number];
  scrollBehavior: (typeof DIALOG_SCROLL_BEHAVIORS)[number];
  modal: boolean;
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  showCloseButton: boolean;
};

const imports = [NEXA_DIALOG, NexaButton, NexaInput, NexaCheckbox];

const meta: Meta<Args> = {
  title: "Components/Dialog",
  args: {
    size: "md",
    placement: "center",
    scrollBehavior: "inside",
    modal: true,
    closeOnEscape: true,
    closeOnBackdropClick: true,
    showCloseButton: true,
  },
  argTypes: {
    size: { control: "select", options: DIALOG_SIZES },
    placement: { control: "inline-radio", options: DIALOG_PLACEMENTS },
    scrollBehavior: { control: "inline-radio", options: DIALOG_SCROLL_BEHAVIORS },
  },
  render: (args) => ({
    props: { ...args, last: "" },
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDialogTrigger]="dlg">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <nexa-dialog #dlg [size]="size" [placement]="placement" [scrollBehavior]="scrollBehavior" [modal]="modal"
        [closeOnEscape]="closeOnEscape" [closeOnBackdropClick]="closeOnBackdropClick" [showCloseButton]="showCloseButton"
        (closed)="last = $any($event) ?? 'dismissed'">
        <h2 nexaDialogTitle>Edit profile</h2>
        <p nexaDialogDescription>Make changes to your profile. Click save when you are done.</p>
        <div nexaDialogBody style="display: grid; gap: 12px">
          <nexa-input label="Name" value="Ada Lovelace" fullWidth />
          <nexa-input label="Username" value="@ada" fullWidth />
          <nexa-checkbox>Make my profile public</nexa-checkbox>
        </div>
        <div nexaDialogFooter>
          <button nexaButton variant="secondary" nexaDialogClose="cancel">Cancel</button>
          <button nexaButton nexaDialogClose="save">Save</button>
        </div>
      </nexa-dialog>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };
export const FullScreen: Story = { args: { size: "full" } };
export const TopPlacement: Story = { args: { placement: "top" } };
export const NonModal: Story = { args: { modal: false } };

const longText = Array.from(
  { length: 30 },
  (_, i) => `<p>Paragraph ${i + 1}. Long content shows the difference between the two scroll behaviours.</p>`,
).join("");

const scrollStory = (behavior: "inside" | "outside"): Story => ({
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDialogTrigger]="dlg">Read terms</button>
      <nexa-dialog #dlg scrollBehavior="${behavior}">
        <h2 nexaDialogTitle>Terms of service</h2>
        <div nexaDialogBody>${longText}</div>
        <div nexaDialogFooter><button nexaButton nexaDialogClose>Accept</button></div>
      </nexa-dialog>`,
  }),
});

export const ScrollInside: Story = scrollStory("inside");
export const ScrollOutside: Story = scrollStory("outside");

/** dialogRole="alertdialog": no ×, no Escape, no backdrop close. The user must choose. */
export const AlertDialog: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button nexaButton variant="danger" [nexaDialogTrigger]="dlg">Delete account</button>
      <nexa-dialog #dlg dialogRole="alertdialog" size="sm" [closeOnEscape]="false" [closeOnBackdropClick]="false"
        [showCloseButton]="false">
        <h2 nexaDialogTitle>Delete account?</h2>
        <p nexaDialogDescription>This permanently deletes your account and all of its data.</p>
        <div nexaDialogFooter>
          <button nexaButton variant="secondary" nexaDialogClose data-autofocus>Cancel</button>
          <button nexaButton variant="danger" nexaDialogClose="delete">Delete</button>
        </div>
      </nexa-dialog>`,
  }),
};

/**
 * A confirmation inside a dialog. "Keep editing" (and Escape) closes only the
 * confirmation; "Discard" has `closeAll`, so the editor behind it closes too.
 */
export const Nested: Story = {
  render: () => ({
    props: { last: "" },
    moduleMetadata: { imports },
    template: `
      <button nexaButton [nexaDialogTrigger]="outer">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <nexa-dialog #outer (closed)="last = $any($event) ?? 'dismissed'">
        <h2 nexaDialogTitle>Edit profile</h2>
        <div nexaDialogBody><nexa-input label="Name" value="Ada Lovelace" fullWidth /></div>
        <div nexaDialogFooter>
          <button nexaButton variant="secondary" [nexaDialogTrigger]="confirm">Cancel…</button>
          <button nexaButton nexaDialogClose="save">Save</button>
        </div>
        <nexa-dialog #confirm size="sm" dialogRole="alertdialog" [showCloseButton]="false">
          <h2 nexaDialogTitle>Discard changes?</h2>
          <p nexaDialogDescription>Your edits to the profile will be lost.</p>
          <div nexaDialogFooter>
            <button nexaButton variant="secondary" nexaDialogClose data-autofocus>Keep editing</button>
            <button nexaButton variant="danger" nexaDialogClose="discard" closeAll>Discard</button>
          </div>
        </nexa-dialog>
      </nexa-dialog>`,
  }),
};

export const TwoWayBinding: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <button nexaButton (click)="open = true">Open with [(open)]</button>
      <p>open: {{ open }}</p>
      <nexa-dialog [(open)]="open">
        <h2 nexaDialogTitle>Controlled</h2>
        <p nexaDialogDescription>The parent owns the open state.</p>
        <div nexaDialogFooter><button nexaButton variant="secondary" nexaDialogClose>Close</button></div>
      </nexa-dialog>`,
  }),
};
