import { Button, EmptyState } from "@nexa-ui/react";

export default function Error() {
  return (
    <EmptyState
      kind="error"
      variant="dashed"
      title="The invoices didn't load"
      action={
        <>
          <Button size="sm">Try again</Button>
          <Button size="sm" variant="ghost">
            Get help
          </Button>
        </>
      }
    >
      The server didn't answer. Your invoices are safe.
    </EmptyState>
  );
}
