import { type FileState } from "@nexa-ui/core";
import { Component, signal } from "@angular/core";
import { NexaFileUpload } from "@nexa-ui/angular";

@Component({
  selector: "demo-file-upload-progress",
  imports: [NexaFileUpload],
  template: `
    <nexa-file-upload
      label="Documents"
      hint="Nothing leaves this page"
      multiple
      fullWidth
      [value]="files()"
      (valueChange)="change($event)"
      [fileState]="stateOf()"
    />
  `,
})
export default class FileUploadProgressDemo {
  readonly files = signal<readonly File[]>([]);
  readonly stateOf = signal<(file: File) => FileState | undefined>(() => undefined);
  private readonly states = new Map<File, FileState>();

  change(next: readonly File[]) {
    for (const file of next) if (!this.files().includes(file)) this.upload(file);
    this.files.set(next);
  }

  // Here you would send the file. This only counts to 100.
  private upload(file: File, progress = 0) {
    this.states.set(file, progress < 100 ? { status: "uploading", progress } : { status: "done" });
    // A new function tells the list to look again.
    this.stateOf.set((one) => this.states.get(one));
    if (progress < 100) setTimeout(() => this.upload(file, progress + 10), 200);
  }
}
