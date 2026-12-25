import { MaskedNumber } from "@nexa-ui/react";
import { IBAN } from "../../examples/finance-data";
import { bool, number } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { visibleEnd: number(4, 0, 8), copyable: bool(true), hideToggle: bool(), bordered: bool() },
  always: ["copyable"],
  render: (props) => <MaskedNumber value={IBAN} {...props} />,
  react: (a) => `<MaskedNumber value="NL91ABNA0417164300"${a} />`,
  angular: (a) => `<nexa-masked-number value="NL91ABNA0417164300"${a} />`,
} satisfies PlaygroundSpec;
