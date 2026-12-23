import { TOAST_PLACEMENTS, TOAST_VARIANTS } from "@nexa-ui/core";
import { Button, Toaster, toast } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

// The only <Toaster> of the page. The examples below it use it too.
export default {
  controls: {
    placement: oneOf(TOAST_PLACEMENTS, "bottom-end"),
    variant: oneOf(TOAST_VARIANTS, "surface"),
    duration: number(5000, 1000, 15000, 1000),
    max: number(4, 1, 8),
    closable: bool(true),
    showProgress: bool(),
  },
  render: (props) => (
    <div className="demo-row">
      <Button color="success" onClick={() => toast.success("Profile saved")}>
        Success
      </Button>
      <Button color="info" onClick={() => toast.info("A new version is available")}>
        Info
      </Button>
      <Button
        color="danger"
        onClick={() => toast.error("Upload failed", { description: "The file is larger than 10 MB." })}
      >
        Error
      </Button>
      <Toaster {...props} />
    </div>
  ),
  react: (a) => `// Once, in the root of your app
<Toaster${a} />

// Anywhere
toast.success("Profile saved");
toast.error("Upload failed", { description: "The file is larger than 10 MB." });`,
  angular: (a) => `<!-- Once, in the root of your app -->
<nexa-toaster${a} />

// Anywhere
toast = inject(NexaToast);
this.toast.success("Profile saved");
this.toast.error("Upload failed", { description: "The file is larger than 10 MB." });`,
} satisfies PlaygroundSpec;
