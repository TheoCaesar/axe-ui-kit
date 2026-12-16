import { DIALOG_PLACEMENTS, DIALOG_SCROLL_BEHAVIORS, DIALOG_SIZES } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeButton } from "../button/button";
import { AxeCheckbox } from "../checkbox/checkbox";
import { AxeInput } from "../input/input";
import { AXE_DIALOG } from "./dialog";

type Args = {
  size: (typeof DIALOG_SIZES)[number];
  placement: (typeof DIALOG_PLACEMENTS)[number];
  scrollBehavior: (typeof DIALOG_SCROLL_BEHAVIORS)[number];
  modal: boolean;
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  showCloseButton: boolean;
};

const imports = [AXE_DIALOG, AxeButton, AxeInput, AxeCheckbox];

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
      <button axeButton [axeDialogTrigger]="dlg">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <axe-dialog #dlg [size]="size" [placement]="placement" [scrollBehavior]="scrollBehavior" [modal]="modal"
        [closeOnEscape]="closeOnEscape" [closeOnBackdropClick]="closeOnBackdropClick" [showCloseButton]="showCloseButton"
        (closed)="last = $any($event) ?? 'dismissed'">
        <h2 axeDialogTitle>Edit profile</h2>
        <p axeDialogDescription>Make changes to your profile. Click save when you are done.</p>
        <div axeDialogBody style="display: grid; gap: 12px">
          <axe-input label="Name" value="Ada Lovelace" fullWidth />
          <axe-input label="Username" value="@ada" fullWidth />
          <axe-checkbox>Make my profile public</axe-checkbox>
        </div>
        <div axeDialogFooter>
          <button axeButton variant="secondary" axeDialogClose="cancel">Cancel</button>
          <button axeButton axeDialogClose="save">Save</button>
        </div>
      </axe-dialog>`,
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
      <button axeButton [axeDialogTrigger]="dlg">Read terms</button>
      <axe-dialog #dlg scrollBehavior="${behavior}">
        <h2 axeDialogTitle>Terms of service</h2>
        <div axeDialogBody>${longText}</div>
        <div axeDialogFooter><button axeButton axeDialogClose>Accept</button></div>
      </axe-dialog>`,
  }),
});

export const ScrollInside: Story = scrollStory("inside");
export const ScrollOutside: Story = scrollStory("outside");

/** dialogRole="alertdialog": no ×, no Escape, no backdrop close. The user must choose. */
export const AlertDialog: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `
      <button axeButton variant="danger" [axeDialogTrigger]="dlg">Delete account</button>
      <axe-dialog #dlg dialogRole="alertdialog" size="sm" [closeOnEscape]="false" [closeOnBackdropClick]="false"
        [showCloseButton]="false">
        <h2 axeDialogTitle>Delete account?</h2>
        <p axeDialogDescription>This permanently deletes your account and all of its data.</p>
        <div axeDialogFooter>
          <button axeButton variant="secondary" axeDialogClose data-autofocus>Cancel</button>
          <button axeButton variant="danger" axeDialogClose="delete">Delete</button>
        </div>
      </axe-dialog>`,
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
      <button axeButton [axeDialogTrigger]="outer">Edit profile</button>
      <p>Last result: {{ last || "–" }}</p>
      <axe-dialog #outer (closed)="last = $any($event) ?? 'dismissed'">
        <h2 axeDialogTitle>Edit profile</h2>
        <div axeDialogBody><axe-input label="Name" value="Ada Lovelace" fullWidth /></div>
        <div axeDialogFooter>
          <button axeButton variant="secondary" [axeDialogTrigger]="confirm">Cancel…</button>
          <button axeButton axeDialogClose="save">Save</button>
        </div>
        <axe-dialog #confirm size="sm" dialogRole="alertdialog" [showCloseButton]="false">
          <h2 axeDialogTitle>Discard changes?</h2>
          <p axeDialogDescription>Your edits to the profile will be lost.</p>
          <div axeDialogFooter>
            <button axeButton variant="secondary" axeDialogClose data-autofocus>Keep editing</button>
            <button axeButton variant="danger" axeDialogClose="discard" closeAll>Discard</button>
          </div>
        </axe-dialog>
      </axe-dialog>`,
  }),
};

export const TwoWayBinding: Story = {
  render: () => ({
    props: { open: false },
    moduleMetadata: { imports },
    template: `
      <button axeButton (click)="open = true">Open with [(open)]</button>
      <p>open: {{ open }}</p>
      <axe-dialog [(open)]="open">
        <h2 axeDialogTitle>Controlled</h2>
        <p axeDialogDescription>The parent owns the open state.</p>
        <div axeDialogFooter><button axeButton variant="secondary" axeDialogClose>Close</button></div>
      </axe-dialog>`,
  }),
};
