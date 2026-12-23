import { Button } from "@nexa-ui/react";

export default function Colors() {
  return (
    <div className="demo-row">
      <Button color="success">Approve</Button>
      <Button color="warning">Pause</Button>
      <Button color="danger">Delete</Button>
      <Button variant="secondary" color="info">
        Details
      </Button>
      <Button variant="ghost" color="danger">
        Remove
      </Button>
    </div>
  );
}
