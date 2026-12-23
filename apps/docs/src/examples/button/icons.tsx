import { Button, Tooltip } from "@nexa-ui/react";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function Icons() {
  return (
    <div className="demo-row">
      <Button color="success">
        <Icon d="M5 13l4 4L19 7" /> Approve
      </Button>
      <Tooltip content="Edit" relationship="label">
        <Button iconOnly variant="secondary">
          <Icon d="M4 20h4L19 9l-4-4L4 16v4z" />
        </Button>
      </Tooltip>
      <Tooltip content="Delete" relationship="label">
        <Button iconOnly variant="ghost" color="danger">
          <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </Button>
      </Tooltip>
    </div>
  );
}
