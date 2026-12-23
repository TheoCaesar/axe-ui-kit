import { Component, inject } from "@angular/core";
import { NexaButton, NexaToast } from "@nexa-ui/angular";

/** Plays an upload that works or fails. */
const upload = (works: boolean) =>
  new Promise<string>((resolve, reject) =>
    setTimeout(() => (works ? resolve("report.pdf") : reject(new Error("No connection"))), 1500),
  );

@Component({
  selector: "demo-toast-promise",
  imports: [NexaButton],
  template: `
    <div class="demo-row">
      <button nexaButton (click)="run(true)">Upload</button>
      <button nexaButton variant="secondary" (click)="run(false)">Upload without internet</button>
    </div>
  `,
})
export default class Follow {
  private readonly toast = inject(NexaToast);

  run(works: boolean) {
    this.toast
      .promise(upload(works), {
        loading: "Uploading…",
        success: (file) => `${file} uploaded`,
        error: (error) => ({ title: "Upload failed", description: (error as Error).message }),
      })
      .catch(() => {}); // The toast already shows it.
  }
}
