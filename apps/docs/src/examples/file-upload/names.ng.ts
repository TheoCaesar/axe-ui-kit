import { Component, signal } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";

const start = [
  new File(["# Shopping\n\n- Bread\n- Cheese\n"], "shopping.md", { type: "text/markdown" }),
  new File([new Uint8Array(240_000)], "holiday.zip", { type: "application/zip" }),
];

@Component({
  selector: "demo-file-upload-names",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload label="Attachments" variant="button" multiple view="names" [(value)]="files" />
  `,
})
export default class FileUploadNamesDemo {
  readonly files = signal<readonly File[]>(start);
}
