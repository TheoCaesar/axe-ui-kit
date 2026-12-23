import { Input } from "@nexa-ui/react";

export default function PrefixSuffix() {
  return (
    <div className="demo-field">
      <Input label="Website" prefix="https://" suffix=".com" placeholder="my-site" fullWidth />
      <Input label="Bio" maxLength={80} showCount helperText="Short is sweet." fullWidth />
    </div>
  );
}
