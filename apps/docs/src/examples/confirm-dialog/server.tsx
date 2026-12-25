import { Button, ConfirmDialog } from "@nexa-ui/react";
import { useRef, useState } from "react";

export default function ConfirmDialogServerDemo() {
  const tries = useRef(0);
  const [gone, setGone] = useState(false);
  const remove = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (++tries.current === 1) return "Somebody is still working in it.";
    setGone(true);
  };
  return (
    <div>
      <ConfirmDialog
        title="Delete Acme?"
        consequences={["12 pages are deleted", "Your 3 teammates lose their work"]}
        phrase="acme"
        labels={{ confirm: "Delete" }}
        onConfirm={remove}
        trigger={
          <Button color="danger" disabled={gone}>
            Delete project
          </Button>
        }
      />
      <p role="status">{gone ? "The project is gone." : ""}</p>
    </div>
  );
}
