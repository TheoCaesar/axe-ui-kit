import type { CascadeOption } from "@nexa-ui/core";
import { CascadingSelect } from "@nexa-ui/react";

const teams: CascadeOption[] = [
  { value: "design", label: "Design", hasChildren: true },
  { value: "sales", label: "Sales", hasChildren: true },
];
/** In your app: fetch("/teams/" + option.value) */
const loadPeople = async (team: CascadeOption): Promise<CascadeOption[]> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return ["Ann", "Bob"].map((name) => ({ value: name, label: `${name} (${team.label})` }));
};

export default function CascadingSelectLoadingDemo() {
  return <CascadingSelect label="Person" options={teams} loadChildren={loadPeople} />;
}
