import { INPUT_SIZES, INPUT_VARIANTS, type ListboxOption } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Combobox, type ComboboxProps } from "./combobox";

const countries: ListboxOption[] = [
  { value: "br", label: "Brazil", group: "Americas" },
  { value: "ca", label: "Canada", group: "Americas" },
  { value: "ci", label: "Côte d’Ivoire", group: "Africa", keywords: ["Ivory Coast"] },
  { value: "gh", label: "Ghana", group: "Africa" },
  { value: "ke", label: "Kenya", group: "Africa" },
  { value: "nl", label: "Netherlands", group: "Europe", keywords: ["Holland"] },
  { value: "no", label: "Norway", group: "Europe" },
  { value: "es", label: "Spain", group: "Europe", keywords: ["España"] },
  { value: "jp", label: "Japan", group: "Asia" },
  { value: "vn", label: "Vietnam", group: "Asia" },
];
const plain = countries.map(({ value, label, keywords }) => ({ value, label, keywords }));

// The value's type depends on `multiple`, which Storybook's args can't express.
type Args = Omit<ComboboxProps, "multiple" | "value" | "defaultValue" | "onValueChange">;

const meta = {
  title: "Components/Combobox",
  args: {
    label: "Country",
    placeholder: "Search…",
    helperText: "Try “holland” or “cote”.",
    errorText: "Choose a country.",
    options: plain,
    variant: "outline",
    size: "md",
    clearable: false,
    disabled: false,
    readOnly: false,
    required: false,
    invalid: false,
    loading: false,
    fullWidth: false,
    autoHighlight: true,
  },
  argTypes: {
    variant: { control: "inline-radio", options: INPUT_VARIANTS },
    size: { control: "inline-radio", options: INPUT_SIZES },
    options: { control: false },
  },
  render: (args) => <Combobox {...args} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Outline: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Underline: Story = { args: { variant: "underline" } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Groups: Story = { args: { options: countries } };
export const StartsWith: Story = { args: { filter: "startsWith", helperText: "Matches the first letters." } };
export const Clearable: Story = { render: (args) => <Combobox {...args} clearable defaultValue="nl" /> };
export const Disabled: Story = { render: (args) => <Combobox {...args} disabled defaultValue="nl" /> };
export const ReadOnly: Story = { render: (args) => <Combobox {...args} readOnly defaultValue="nl" /> };

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {INPUT_SIZES.map((size) => (
        <Combobox key={size} {...args} helperText={undefined} label={size} size={size} />
      ))}
    </div>
  ),
};

export const Multiple: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string[]>(["nl", "gh"]);
    return (
      <div style={{ width: "20rem" }}>
        <Combobox
          {...args}
          multiple
          clearable
          fullWidth
          value={value}
          onValueChange={setValue}
          helperText="Backspace removes the last one."
        />
      </div>
    );
  },
};

export const HideSelectedWithMaximum: Story = {
  render: (args) => (
    <div style={{ width: "20rem" }}>
      <Combobox {...args} multiple hideSelected fullWidth maxSelected={3} helperText="At most three." />
    </div>
  ),
};

export const Creatable: Story = {
  render: function Render(args) {
    const [tags, setTags] = useState(["bug", "docs", "design"]);
    return (
      <div style={{ width: "20rem" }}>
        <Combobox
          {...args}
          label="Tags"
          helperText="Type a new tag and press Enter."
          multiple
          creatable
          fullWidth
          options={tags.map((tag) => ({ value: tag, label: tag }))}
          onCreateOption={(tag) => setTags([...tags, tag])}
        />
      </div>
    );
  },
};

/** The options come from a pretend server that takes half a second. */
export const FromServer: Story = {
  render: function Render(args) {
    const [text, setText] = useState("");
    const [result, setResult] = useState<{ text: string; options: ListboxOption[] }>({
      text: "",
      options: [],
    });
    useEffect(() => {
      const timer = setTimeout(() => {
        const search = text.toLowerCase();
        const options = text ? plain.filter((c) => c.label.toLowerCase().includes(search)) : [];
        setResult({ text, options });
      }, 500);
      return () => clearTimeout(timer);
    }, [text]);
    const loading = result.text !== text;
    return (
      <Combobox
        {...args}
        filter={false}
        loading={loading}
        options={loading ? [] : result.options}
        onInputChange={setText}
        emptyText={text ? "No results" : "Type to search"}
      />
    );
  },
};

/** 5,000 options; `limit` draws only the first 50 matches. */
export const HugeList: Story = {
  args: {
    label: "Item",
    helperText: "5,000 items, 50 shown.",
    limit: 50,
    options: Array.from({ length: 5000 }, (_, i) => ({ value: String(i), label: `Item ${i + 1}` })),
  },
};
