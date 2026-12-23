import { Component, signal } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";

const start = [
  new File(["# Shopping\n\n- Bread\n- Cheese\n"], "shopping.md", { type: "text/markdown" }),
  new File([new Uint8Array(240_000)], "holiday.zip", { type: "application/zip" }),
];

@Component({
  selector: "demo-file-upload-table",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload label="Documents" multiple maxFiles="10" view="table" preview [(value)]="files" />
  `,
})
export default class FileUploadTableDemo {
  readonly files = signal<readonly File[]>(start);
}
