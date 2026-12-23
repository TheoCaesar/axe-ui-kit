import { Select } from "@nexa-ui/react";

const food = [
  { value: "apple", label: "Apple", group: "Fruit", description: "Sweet or sour" },
  { value: "pear", label: "Pear", group: "Fruit", description: "Soft and sweet" },
  { value: "carrot", label: "Carrot", group: "Vegetables", description: "Good for the eyes" },
  { value: "leek", label: "Leek", group: "Vegetables", description: "Good in soup" },
];

export default function Groups() {
  return (
    <div className="demo-field">
      <Select label="Food" options={food} defaultValue="pear" fullWidth />
    </div>
  );
}
