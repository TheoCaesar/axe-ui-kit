import { PhoneInput } from "@nexa-ui/react";
import { useState } from "react";

export default function PhoneInputValueDemo() {
  const [phone, setPhone] = useState("");
  return (
    <div>
      <PhoneInput
        label="Phone"
        defaultCountry="NL"
        preferred={["NL", "BE"]}
        value={phone}
        onValueChange={setPhone}
      />
      <p>Your app gets: {phone || "nothing yet"}</p>
    </div>
  );
}
