import { FileUpload } from "@nexa-ui/react";

const start = [
  new File(["# Shopping\n\n- Bread\n- Cheese\n"], "shopping.md", { type: "text/markdown" }),
  new File([new Uint8Array(240_000)], "holiday.zip", { type: "application/zip" }),
];

export default function Table() {
  return <FileUpload label="Documents" multiple maxFiles={10} view="table" preview defaultValue={start} />;
}
