import { Alert, Button } from "@nexa-ui/react";

export default function Action() {
  return (
    <Alert
      status="danger"
      title="Upload failed"
      closable
      action={
        <Button size="sm" variant="danger">
          Retry
        </Button>
      }
    >
      The server didn't respond.
    </Alert>
  );
}
