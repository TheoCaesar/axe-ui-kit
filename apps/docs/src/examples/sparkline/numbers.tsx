import { Sparkline } from "@nexa-ui/react";

export default function Numbers() {
  return (
    <div className="demo-stack">
      <span>
        Savings <strong>€8,150</strong> <Sparkline data={[70, 72, 71, 76, 81]} label="Savings" />
      </span>
      <span>
        Costs <strong>€1,840</strong>{" "}
        <Sparkline data={[24, 22, 23, 20, 18]} label="Costs" goodWhen="down" dot />
      </span>
      <span>
        Per day <strong>€61</strong>{" "}
        <Sparkline data={[4, 7, 2, 5, 9, 3, 6]} label="Per day" variant="bars" color="#7c3aed" />
      </span>
    </div>
  );
}
