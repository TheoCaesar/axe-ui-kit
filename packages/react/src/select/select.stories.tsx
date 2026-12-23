import { INPUT_SIZES, INPUT_VARIANTS, type ListboxOption } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Dialog, DialogBody, DialogContent, DialogTitle, DialogTrigger } from "../dialog/dialog";
import { Select, type SelectProps } from "./select";

const fruit: ListboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "grape", label: "Grape" },
  { value: "mango", label: "Mango" },
];
const grouped: ListboxOption[] = [
  { value: "apple", label: "Apple", group: "Fruit" },
  { value: "pear", label: "Pear", group: "Fruit" },
  { value: "carrot", label: "Carrot", group: "Vegetables" },
  { value: "leek", label: "Leek", group: "Vegetables" },
];

// The value's type depends on `multiple`, which Storybook's args can't express.
type Args = Omit<SelectProps, "multiple" | "value" | "defaultValue" | "onValueChange">;

const meta = {
  title: "Components/Select",
  args: {
    label: "Fruit",
    helperText: "Pick your favourite.",
    errorText: "Choose a fruit first.",
    options: fruit,
    variant: "outline",
    size: "md",
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    loading: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    options: { control: false },
  },
  render: (args) => <Select {...args} style={{ width: "14rem" }} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Loading: Story = { args: { loading: true, options: [] } };
export const Empty: Story = { args: { options: [] } };
export const Clearable: Story = { render: (args) => <Select {...args} clearable defaultValue="banana" /> };
export const Disabled: Story = { render: (args) => <Select {...args} disabled defaultValue="banana" /> };
export const ReadOnly: Story = { render: (args) => <Select {...args} readOnly defaultValue="banana" /> };
export const Groups: Story = { args: { options: grouped, label: "Food" } };

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {INPUT_SIZES.map((size) => (
        <Select key={size} {...args} helperText={undefined} label={size} size={size} />
      ))}
    </div>
  ),
};

export const Multiple: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string[]>(["apple", "banana", "mango"]);
    return <Select {...args} multiple clearable maxShown={2} value={value} onValueChange={setValue} />;
  },
};

export const Descriptions: Story = {
  render: () => (
    <Select
      label="Role"
      defaultValue="editor"
      options={[
        { value: "viewer", label: "Viewer", description: "Can read everything" },
        { value: "editor", label: "Editor", description: "Can read and change everything" },
        { value: "admin", label: "Admin", description: "Can also manage people" },
      ]}
    />
  ),
};

export const LongList: Story = {
  render: () => (
    <Select
      label="Year"
      defaultValue="1990"
      options={Array.from({ length: 100 }, (_, i) => String(2026 - i)).map((y) => ({ value: y, label: y }))}
    />
  ),
};

const person = (name: string) => (
  <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
    <Avatar name={name} size="xs" />
    {name}
  </span>
);
export const CustomRendering: Story = {
  render: () => (
    <Select
      label="Assignee"
      defaultValue="1"
      options={[
        { value: "1", label: "Ada Lovelace" },
        { value: "2", label: "Grace Hopper" },
        { value: "3", label: "Alan Turing" },
      ]}
      renderOption={(option) => person(option.label)}
      renderValue={([option]) => option && person(option.label)}
    />
  ),
};

export const InDialog: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogTitle>Order</DialogTitle>
        <DialogBody>
          <Select {...args} fullWidth />
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const InForm: Story = {
  render: function Render(args) {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <Select {...args} name="fruit" defaultValue="grape" />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
};
