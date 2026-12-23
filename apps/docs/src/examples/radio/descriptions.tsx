import { Radio, RadioGroup } from "@nexa-ui/react";
import { useState } from "react";

export default function Descriptions() {
  const [plan, setPlan] = useState("free");
  return (
    <RadioGroup label="Plan" value={plan} onValueChange={setPlan} helperText="You can change this later.">
      <Radio value="free" description="For trying things out">
        Free
      </Radio>
      <Radio value="team" description="For up to ten people">
        Team
      </Radio>
      <Radio value="company" description="Ask us first" disabled>
        Company
      </Radio>
    </RadioGroup>
  );
}
