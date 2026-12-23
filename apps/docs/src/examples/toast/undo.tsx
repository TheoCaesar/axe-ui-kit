import { Button, toast } from "@nexa-ui/react";

// The <Toaster /> is in the root of the app.
export default function Undo() {
  const archive = () =>
    toast.show({
      title: "Message archived",
      action: { label: "Undo", onClick: () => toast.success("Message is back") },
    });
  return <Button onClick={archive}>Archive</Button>;
}
