import { CommandMenu } from "@nexa-ui/react";
import { useEffect, useState } from "react";

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Madrid", "Paris", "Rome", "Vienna"];

/** Stands in for your server. */
const search = (query: string) =>
  new Promise<string[]>((resolve) =>
    setTimeout(() => resolve(cities.filter((city) => city.toLowerCase().includes(query.toLowerCase()))), 500),
  );

export default function Server() {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState({ query: "", names: cities });

  useEffect(() => {
    let old = false;
    void search(query).then((names) => {
      // An answer to an earlier question comes too late.
      if (!old) setFound({ query, names });
    });
    return () => {
      old = true;
    };
  }, [query]);

  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <CommandMenu
        items={found.names.map((name) => ({ value: name, label: name }))}
        filter={false}
        query={query}
        onQueryChange={setQuery}
        loading={found.query !== query}
        labels={{ title: "Cities", placeholder: "Search for a city…" }}
      />
    </div>
  );
}
