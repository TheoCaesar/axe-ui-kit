import { Button, Divider } from "@nexa-ui/react";

export default function Label() {
  return (
    <div className="demo-field">
      <Button fullWidth>Sign in with a passkey</Button>
      <Divider>or</Divider>
      <Button fullWidth variant="secondary">
        Use your password
      </Button>
    </div>
  );
}
