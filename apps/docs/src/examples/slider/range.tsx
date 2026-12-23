import { Slider } from "@nexa-ui/react";
import { useState } from "react";

const euro = (value: number) => `€${value}`;

export default function Range() {
  const [price, setPrice] = useState([20, 65]);
  const [searched, setSearched] = useState(price);
  return (
    <div className="demo-field">
      <Slider
        label="Price"
        value={price}
        onValueChange={setPrice}
        onValueCommit={setSearched}
        formatValue={euro}
        minDistance={10}
        showValue
      />
      <span>Searched from {searched.map(euro).join(" to ")}</span>
    </div>
  );
}
