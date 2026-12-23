import { FileUpload } from "@nexa-ui/react";

const start = [
  new File(["# Shopping\n\n- Bread\n- Cheese\n"], "shopping.md", { type: "text/markdown" }),
  new File([new Uint8Array(240_000)], "holiday.zip", { type: "application/zip" }),
];

export default function Names() {
  return <FileUpload label="Attachments" variant="button" multiple view="names" defaultValue={start} />;
}
