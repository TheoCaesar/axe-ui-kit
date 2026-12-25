import { FLAG_COUNTRIES, getCountryName } from "@nexa-ui/core";
import { Flag } from "@nexa-ui/react";

export default function All() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(9rem, 1fr))", gap: 12 }}>
      {FLAG_COUNTRIES.map((country) => (
        <span key={country} style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Flag country={country} /> {getCountryName(country, "en")}
        </span>
      ))}
    </div>
  );
}
