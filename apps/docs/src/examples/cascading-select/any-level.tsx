import { CascadingSelect } from "@nexa-ui/react";
import { useState } from "react";
import { PLACES } from "../app-data";

export default function CascadingSelectAnyLevelDemo() {
  const [path, setPath] = useState<readonly string[] | null>(["nl"]);
  return (
    <div>
      <CascadingSelect label="Deliver to" options={PLACES} anyLevel value={path} onValueChange={setPath} />
      <p>Your app gets: {JSON.stringify(path)}</p>
    </div>
  );
}
