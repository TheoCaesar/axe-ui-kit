import { getGroupCheckedState } from "@nexa-ui/core";
import { Checkbox } from "@nexa-ui/react";
import { useState } from "react";

const names = ["Cheese", "Mushrooms", "Olives"];

export default function SelectAll() {
  const [chosen, setChosen] = useState([true, false, false]);
  return (
    <div className="demo-stack">
      <Checkbox
        checked={getGroupCheckedState(chosen)}
        onCheckedChange={(checked) => setChosen(names.map(() => checked))}
      >
        All toppings
      </Checkbox>
      {names.map((name, index) => (
        <Checkbox
          key={name}
          checked={chosen[index]}
          onCheckedChange={(checked) => setChosen(chosen.map((old, i) => (i === index ? checked : old)))}
        >
          {name}
        </Checkbox>
      ))}
    </div>
  );
}
