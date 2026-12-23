import type { ListboxOption } from "@nexa-ui/core";
import { Combobox } from "@nexa-ui/react";
import { useRef, useState } from "react";
import { countries } from "./countries";

/** Plays the server. In your app this is a fetch(). */
async function find(text: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return countries.filter((country) => country.label.toLowerCase().includes(text.toLowerCase()));
}

export default function Server() {
  const [text, setText] = useState("");
  const [options, setOptions] = useState<ListboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const latest = useRef("");

  const search = async (typed: string) => {
    latest.current = typed;
    setText(typed);
    setOptions([]);
    setLoading(typed !== "");
    if (!typed) return;
    const found = await find(typed);
    if (latest.current !== typed) return; // An older answer that came in late.
    setOptions(found);
    setLoading(false);
  };

  return (
    <div className="demo-field">
      <Combobox
        label="Country"
        filter={false}
        fullWidth
        loading={loading}
        options={options}
        emptyText={text ? "No results" : "Type to search"}
        onInputChange={(typed) => void search(typed)}
      />
    </div>
  );
}
