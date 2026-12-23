import { Component, signal } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";

// Two drawn pictures to start with. Yours come from the user, or from your server.
const picture = (name: string, color: string) =>
  new File(
    [
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="${color}"/><path d="M0 600 220 280 360 480 460 360 600 600z" opacity=".35"/></svg>`,
    ],
    name,
    { type: "image/svg+xml" },
  );
const start = [picture("mountains.svg", "#0369a1"), picture("sunset.svg", "#c2410c")];

@Component({
  selector: "demo-file-upload-gallery",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload
      label="Photos"
      accept="image/*"
      multiple
      maxFiles="6"
      view="gallery"
      preview
      [(value)]="files"
    />
  `,
})
export default class FileUploadGalleryDemo {
  readonly files = signal<readonly File[]>(start);
}
