import { Input, InputGroup, Select } from "@nexa-ui/react";

const currencies = [
  { value: "eur", label: "EUR" },
  { value: "usd", label: "USD" },
];

export default function InputGroupDropdownDemo() {
  return (
    <InputGroup label="Price" helperText="Without tax">
      <Input inputMode="decimal" placeholder="0.00" />
      <Select aria-label="Currency" options={currencies} defaultValue="eur" />
    </InputGroup>
  );
}
