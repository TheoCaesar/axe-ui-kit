import { CascadingSelect } from "@nexa-ui/react";
import { PLACES } from "../app-data";

export default function CascadingSelectSearchDemo() {
  return <CascadingSelect label="Place" options={PLACES} searchable clearable helperText='Try "haar"' />;
}
