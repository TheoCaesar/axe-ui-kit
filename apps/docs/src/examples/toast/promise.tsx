import { Button, toast } from "@nexa-ui/react";

/** Plays an upload that works or fails. */
const upload = (works: boolean) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(() => (works ? resolve("report.pdf") : reject(new Error("No connection"))), 1500),
  );

export default function Follow() {
  const run = (works: boolean) => {
    toast
      .promise(upload(works), {
        loading: "Uploading…",
        success: (file) => `${file} uploaded`,
        error: (error) => ({ title: "Upload failed", description: (error as Error).message }),
      })
      .catch(() => {}); // The toast already shows it.
  };
  return (
    <div className="demo-row">
      <Button onClick={() => run(true)}>Upload</Button>
      <Button variant="secondary" onClick={() => run(false)}>
        Upload without internet
      </Button>
    </div>
  );
}
