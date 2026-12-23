import { Component } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";

@Component({
  selector: "demo-file-upload-button",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload
      label="Profile photo"
      variant="button"
      accept="image/*"
      maxSize="2000000"
      helperText="At most 2 MB."
      [labels]="{ browse: 'Choose a photo' }"
    />
  `,
})
export default class FileUploadButtonDemo {}
