import { TOAST_PLACEMENTS, TOAST_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/button";
import { Toaster, toast } from "./toast";

const row = { display: "flex", flexWrap: "wrap", gap: 8 } as const;

const meta = {
  title: "Components/Toast",
  component: Toaster,
  args: {
    placement: "bottom-end",
    variant: "surface",
    duration: 5000,
    max: 4,
    closable: true,
    showProgress: false,
  },
  argTypes: {
    placement: { control: "select", options: TOAST_PLACEMENTS },
    variant: { control: "inline-radio", options: TOAST_VARIANTS },
    toaster: { control: false },
  },
  render: (args) => (
    <div style={row}>
      <Button onClick={() => toast.success("Profile saved")}>Success</Button>
      <Button onClick={() => toast.info("A new version is available")}>Info</Button>
      <Button onClick={() => toast.warning("Your trial ends tomorrow")}>Warning</Button>
      <Button onClick={() => toast.error("Upload failed", { description: "The file is larger than 10 MB." })}>
        Error
      </Button>
      <Toaster {...args} />
    </div>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Subtle: Story = { args: { variant: "subtle" } };
export const Solid: Story = { args: { variant: "solid" } };
/** The bar shows the time left; it stops while the pointer is on the toasts. */
export const WithProgress: Story = { args: { showProgress: true } };

export const WithAction: Story = {
  render: (args) => (
    <>
      <Button
        onClick={() =>
          toast.show({
            title: "Message archived",
            status: "neutral",
            action: { label: "Undo", onClick: () => toast.success("Restored") },
          })
        }
      >
        Archive
      </Button>
      <Toaster {...args} />
    </>
  ),
};

/** One toast that follows a promise: loading, then the result. */
export const FollowPromise: Story = {
  render: (args) => {
    const save = (ok: boolean) =>
      new Promise<string>((resolve, reject) =>
        setTimeout(() => (ok ? resolve("report.pdf") : reject(new Error("No connection"))), 1500),
      );
    const run = (ok: boolean) =>
      toast
        .promise(save(ok), {
          loading: "Uploading…",
          success: (file) => `${file} uploaded`,
          error: (error) => ({ title: "Upload failed", description: (error as Error).message }),
        })
        .catch(() => {});
    return (
      <div style={row}>
        <Button onClick={() => run(true)}>Works</Button>
        <Button onClick={() => run(false)}>Fails</Button>
        <Toaster {...args} />
      </div>
    );
  },
};

export const Placements: Story = {
  render: (args) => (
    <div style={row}>
      {TOAST_PLACEMENTS.map((placement) => (
        <Button key={placement} variant="secondary" onClick={() => toast.info(placement, { placement })}>
          {placement}
        </Button>
      ))}
      <Toaster {...args} />
    </div>
  ),
};

/** Stays until it is closed from code or with the ×. */
export const Persistent: Story = {
  render: (args) => (
    <div style={row}>
      <Button onClick={() => toast.warning("You are offline", { id: "offline", duration: Infinity })}>
        Go offline
      </Button>
      <Button variant="secondary" onClick={() => toast.dismiss("offline")}>
        Back online
      </Button>
      <Toaster {...args} />
    </div>
  ),
};
